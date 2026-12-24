## THE MACHINE THAT PLAYS (23 Dec 2026): `--only=soak --shots=<ABS dir>`, headless or not. WS_SOAK="warrior:1 mage:2 ..." what it plays, a hero
## and a floor each; WS_SOAK_SECS how long each, seconds of the game (90); WS_SOAK_SEED. The level select's test hero for the floor walks
## it to its nearest monsters and fights them, uses every button, opens and shuts the bag, the map and the pause, goes to the boss, falls to
## him and fights him again; home by the waypoint, down again; and falls for good: the game begun again, as a player's is.
## It judges nothing of its own but three things: `SOAK STILL` a frame of more than two seconds, not while a place is laid;
## `SOAK STUCK` the way pushed, he nowhere for four seconds, and no step free to him on any side; `SOAK LOST` a floor asked for and not come to. What the engine
## says (SCRIPT ERROR, ERROR) is read from its output, after the last `SOAK @` line, which says who, where and what he was at.
extends RefCounted

const Save := preload("res://scripts/save.gd")

## (sent by nobody)
signal never

## (what is played outlives the game begun again: main.gd _begin_again)
static var at := 0
static var stills := 0

var M
var h
var secs := 90.0
var rng := RandomNumberGenerator.new()
var what := ""
var t := 0.0
var _last := 0
var _path := PackedVector2Array()
var _pi := 0
var _plan := 0.0
var _act := 0.0
var _down := {}
var _was := Vector2.INF
var _stood := 0.0
var _laying := false


func _say(s: String) -> void:
	print("SOAK %s" % s)


func _at(s: String) -> void:
	what = s
	_say("@ %s %s %s %.0f" % [h.cls, M.place, s, t])


func _boss():
	for m in M._monsters.list if M._monsters != null else []:
		if is_instance_valid(m) and m.boss and not m.dead and not m.is_queued_for_deletion():
			return m
	return null


## A frame of the game; what stood still in it said.
func _frame() -> float:
	await M.get_tree().process_frame
	var now := Time.get_ticks_msec()
	if _last > 0 and now - _last > 2000 and not _laying:
		stills += 1
		_say("STILL %d ms: %s %s %s" % [now - _last, h.cls, M.place, what])
	_last = now
	var dt: float = M.get_process_delta_time()
	t += dt
	return dt


func _wait(s: float) -> void:
	var u := 0.0
	while u < s:
		u += await _frame()


func _let_go() -> void:
	for a in _down:
		Input.action_release(a)
	_down = {}
	h.auto_dir = Vector2.ZERO


func _tap(a: String) -> void:
	Input.action_press(a)
	_down[a] = 0.06


## He plays for `s` seconds: toward `goal` (a function giving a place), all buttons.
func _play(s: float, goal: Callable) -> void:
	var u := 0.0
	while u < s:
		var dt := await _frame()
		u += dt
		if not h.alive:
			return
		# (a screen his button opened, an altar's or a keeper's: looked at and shut)
		if M.get_tree().paused and u > 0.5:
			await _wait(0.5)
			if M._inv.visible:
				M._inv.toggle()
			M._mini.show_panel("")
			await _wait(0.1)
			if M.get_tree().paused:
				_say("PAUSED still: %s %s %s (bag %s, panel '%s')" % [h.cls, M.place, what, M._inv.visible, M._mini.open])
				M.get_tree().paused = false
		for a in _down.keys():
			_down[a] -= dt
			if _down[a] <= 0.0:
				Input.action_release(a)
				_down.erase(a)
		_plan -= dt
		if _plan <= 0.0:
			_plan = 0.8
			var g: Vector2 = goal.call()
			_path = M._touch._path_to(g) if g != Vector2.INF else PackedVector2Array()
			_pi = 0
		while _pi < _path.size() - 1 and h.world.distance_to(_path[_pi]) < 0.4:
			_pi += 1
		var near = _nearest(3.0)
		var far: bool = _pi < _path.size() and h.world.distance_to(_path[_path.size() - 1]) > (1.2 if near == null else 1.6)
		h.auto_dir = M._touch._screen_way(_path[_pi] - h.world) if far else Vector2.ZERO
		if near != null:
			h.touch_aim = {0: near.world, 1: near.world}
			if near.world.distance_to(h.world) > 0.05:
				h.face = (near.world - h.world).normalized()
		else:
			h.touch_aim = {}
		_act -= dt
		if _act <= 0.0:
			_act = rng.randf_range(0.12, 0.45)
			var r := rng.randf()
			if r < 0.45:
				_tap("attack")
			elif r < 0.62:
				Input.action_press("whirl")
				_down["whirl"] = rng.randf_range(0.1, 1.2)
			elif r < 0.72:
				h.auto_lunge = h.world + Vector2.from_angle(rng.randf() * TAU) * 4.0
			elif r < 0.8:
				h.auto_roll = h.world + Vector2.from_angle(rng.randf() * TAU) * 3.0
			elif r < 0.86:
				_tap("change")
			elif r < 0.92 and (M._way == null or h.world.distance_to(M._way.at) > 2.0):
				_tap("interact")
			elif r < 0.94:
				_tap("potion")
		# (stuck: pushed, nothing at hand, and nowhere)
		if h.auto_dir == Vector2.ZERO or near != null or h.scene_on or h.scene_pace > 0.0 or M._going or _was == Vector2.INF or h.world.distance_to(_was) > 0.3:
			_was = h.world
			_stood = 0.0
		else:
			_stood += dt
			if _stood > 4.0:
				# (caught by the corner of something his way cuts too near: the machine's fault. Nowhere to step at all: the game's)
				if range(16).all(func(k): return not h._clear(h.world.x + 0.25 * cos(TAU * k / 16.0), h.world.y + 0.25 * sin(TAU * k / 16.0))):
					_say("STUCK %s %s %s at %s, his way on %s" % [h.cls, M.place, what, h.world, _path[_pi]])
				h.world = _path[_pi]
				_was = Vector2.INF
				_stood = 0.0
		if h.life < h.max_life * 0.35:
			h.life = h.max_life


func _nearest(reach: float):
	var best = null
	var bd := reach
	if M._monsters == null:
		return null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.is_queued_for_deletion() and not M._monsters.shut_in(m):
			var d: float = m.world.distance_to(h.world)
			if d < bd:
				bd = d
				best = m
	return best


func _to_foe() -> Vector2:
	var m = _nearest(200.0)
	return m.world if m != null else Vector2.INF


func _to_boss() -> Vector2:
	var b = _boss()
	return b.world if b != null else _to_foe()


func _go(where: String, how: String) -> void:
	_laying = true
	await M.go_to(where, how)
	_laying = false
	_last = 0
	if M.place != where:
		_say("LOST %s: asked for %s, in %s" % [h.cls, where, M.place])


func _screens() -> void:
	_let_go()
	for s in ["bag", "map", "pause"]:
		_at("screen " + s)
		if s == "bag":
			M._inv.toggle()
			for p in ["gear", "attacks", "talents", "lexicon", "words"]:
				if M._inv.visible:
					M._inv._page = p if p in ["gear", "attacks", "talents"] else M._inv._page
					await _wait(0.2)
			M._inv.toggle()
		elif s != "map" or not M.is_home(M.place):
			M._mini.show_panel(s)
			await _wait(0.4)
			M._mini.show_panel("")
		await _wait(0.2)


func _by_way() -> void:
	var from: String = M.place
	_let_go()
	if M._way == null:
		return
	# (a button of his let go of just now is still "just pressed" this frame: it used the waypoint as well, and he was home and down again)
	await _wait(0.1)
	h.world = M._way.at
	await _wait(0.4)
	if not M._way.awake:
		return
	# (thrown off it, or in the middle of a leap as he was set on it: set on it once more)
	if not M._way.here():
		h.world = M._way.at
		await _wait(0.6)
		if not M._way.here():
			_say("OFF the waypoint: %s %s %.1f tiles from it" % [h.cls, from, h.world.distance_to(M._way.at)])
			return
	_laying = true
	M._way.warp()
	await _wait(1.2)
	_laying = false
	_last = 0
	if M.place == from:
		_say("LOST %s: by the waypoint from %s, still there (awake %s, alive %s, on it %s, %.1f tiles from it, begun %s, on the way elsewhere %s, held %s)" % [h.cls, from, M._way.awake, h.alive, M._way.here(), h.world.distance_to(M._way.at), M._way._warping, M._going, M.get_tree().paused])


func _fall(why: String) -> void:
	_at("falls " + why)
	_let_go()
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	var u := 0.0
	while u < 5.0 and M._mini.open != "death":
		u += await _frame()
		# (ONE LIFE: whether he rises is asked first: no)
		if M._revive != null and M._revive.state == "asking":
			M._revive.press("no")
			u = 0.0
			await _wait(0.2)
	if M._mini.open != "death":
		_say("LOST %s %s: fallen, and no screen" % [h.cls, M.place])
		return
	M._mini._press("death")
	# (the game begun again: nothing more is done from here, its next run goes on from the list)
	if M._beginning_again:
		await never


func run(main, hero, _dir: String) -> void:
	M = main
	h = hero
	var list := OS.get_environment("WS_SOAK").split(" ", false)
	if OS.get_environment("WS_SOAK_SECS") != "":
		secs = float(OS.get_environment("WS_SOAK_SECS"))
	while at < list.size():
		var who: String = list[at].get_slice(":", 0)
		var f := int(list[at].get_slice(":", 1))
		rng.seed = hash("%s %s" % [list[at], OS.get_environment("WS_SOAK_SEED")])
		seed(rng.seed)
		at += 1
		t = 0.0
		var began := Time.get_ticks_msec()
		_say("== %s floor %d" % [who, f])
		M.set_class(who, true)
		Save.restore_run(M, M.trial_run(who, f))
		M.loot.derive()
		M.loot.taught = true
		M.hero_mode = "normal"
		M.trial = 0
		h.life = h.max_life
		h.talents = (load("res://scripts/talents.gd").D["trees"][who]["talents"] as Array).map(func(x): return x["id"]) if rng.randf() < 0.5 and load("res://scripts/talents.gd").D.get("trees", {}).has(who) else h.talents
		await _go("floor%d" % f, "down" if f > 1 else "start")
		_at("walks and fights")
		await _play(secs * 0.3, _to_foe)
		await _screens()
		_at("goes to the boss")
		var b = _boss()
		if b != null and M.tower == null and M.stone == null:
			h.world = M._spot_near(b.world, 13.0, h.world)
		await _play(secs * 0.27, _to_boss)
		await _fall("at the boss")
		await _wait(0.5)
		if h.alive:
			_at("again")
			await _play(secs * 0.13, _to_boss)
		else:
			h.revive(0.0)
			M._mini.show_panel("")
			M._fell_for = -1.0
		_at("home by the waypoint")
		await _by_way()
		await _play(secs * 0.05, func(): return h.world + Vector2.from_angle(rng.randf() * TAU) * 4.0)
		await _screens()
		if M.is_home(M.place):
			_at("down by the waypoint")
			await _by_way()
			await _play(secs * 0.12, _to_foe)
		_say("== done %s floor %d: %.0f s played in %.0f" % [who, f, t, (Time.get_ticks_msec() - began) / 1000.0])
		_let_go()
		# (and falls for good: a test hero's game is begun again, main.gd death_done)
		M.trial = f
		M.retry = {}
		await _fall("for good")
		await _wait(3.0)
		M.trial = 0
	_say("DONE: %d played, %d stills" % [at, stills])
