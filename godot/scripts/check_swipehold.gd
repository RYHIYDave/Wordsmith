## SWIPE+HOLD AND THE PLAIN ROLL, CHECKED (swipe_hold.gd, roll.gd; `--only=swipehold --shots=<dir>`): the switch is set by the check
## itself, on and then off, whatever the command line says. A line a step (SWIPEHOLD nn OK or WRONG):
##   THE GESTURE, TOLD APART: synthetic touches (two thumbs, AUTO AIM; and ONE HAND), a controller's A and the Space key, each over a
##     range of timings and distances: a tap is only the quick attack, a hold only the slow one, a swipe only the roll, a swipe+hold
##     only the swipe move; no other one ever comes of any of them.
##   THE ROLL FROM LEVEL 1: every class at level 1, his swipe move not open yet, rolls 3 tiles, nothing touching him early in it, hurt
##     again once it is over, not again before its wait.
##   THE TALENTS: each class's stone turns its roll into its own move, which does what its card says.
##   THE SWITCH OFF: a swipe, A and Space are the swipe move as they were, at once; no roll; no stone in any tree.
extends "res://scripts/check_talents.gd"

const SH := preload("res://scripts/swipe_hold.gd")
const RollT := preload("res://scripts/roll.gd")
const Iso := preload("res://scripts/iso.gd")

var T  # touch.gd
## (the word each line is printed under: SWIPEHOLD, or SWIPETRY for the try switch's check)
var tag := "SWIPEHOLD"
## (the kinds the touch layer asked for in a gesture, in order, no repeats)
var seen: Array = []


## The nearest place to him with open floor all round, 4 tiles every way, where he may stand on each of its tiles too (a barrel, a
## stone, a cut tile: map.fits, as his roll and a thrown enemy go by): he is set there, facing down the floor's +x. (check_talents.gd's
## asks only the tiles; with A FLOOR LAID NEW ON EACH VISIT on, main.gd NEW_FLOOR, floor 1's laying has its props in the spot it found)
func _open_ground() -> void:
	var best := Vector2.INF
	var at := Vector2i(floori(h.world.x), floori(h.world.y))
	for r in 40:
		for dy in range(-r, r + 1):
			for dx in range(-r, r + 1):
				if maxi(absi(dx), absi(dy)) != r:
					continue
				var c := at + Vector2i(dx, dy)
				var clear := true
				for y in range(-4, 5):
					for x in range(-6, 7):
						if not h.map.open_at(c.x + x, c.y + y) or not h._clear(c.x + x + 0.5, c.y + y + 0.5):
							clear = false
							break
					if not clear:
						break
				if clear:
					best = Vector2(c.x + 0.5, c.y + 0.5)
					break
			if best != Vector2.INF:
				break
		if best != Vector2.INF:
			break
	if best != Vector2.INF:
		h.world = best
	h.face = Vector2(1, 0)


func _line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("%s %02d %s: %s" % [tag, n, "OK" if ok else "WRONG", what])


func _switch(on: bool) -> void:
	SH.on = on
	Talents.D = {}
	Talents._b2_tree = {}
	Talents.ready_up()


## A frame, the touch clock moved on `ms`; what the touches asked for in it kept.
func _frame(ms := 10) -> void:
	T.fake_now += ms
	await M.get_tree().process_frame
	if not T.asked.is_empty():
		var k: String = str(T.asked[0])
		if seen.is_empty() or seen.back() != k:
			seen.append(k)
		T.asked = []


func _ev(down: bool, idx: int, gp: Vector2) -> void:
	var e := InputEventScreenTouch.new()
	e.index = idx
	e.pressed = down
	e.position = gp * 2.0
	T._input(e)


func _drag(idx: int, gp: Vector2) -> void:
	var e := InputEventScreenDrag.new()
	e.index = idx
	e.position = gp * 2.0
	T._input(e)


## A finger's gesture on the right of the screen: `path` [[ms, dx, dy], ...] after it lands (its moves eased along each leg, a step a
## frame), lifted at `up` ms; then `after` ms more. The kinds asked for, in order.
func _gesture(path: Array, up: int, after := 300, at := Vector2.INF) -> Array:
	seen = []
	T.asked = []
	var V: Vector2 = T.view_size()
	var p0: Vector2 = at if at != Vector2.INF else Vector2(V.x * 0.72, V.y * 0.55)
	var t := 0
	_ev(true, 0, p0)
	var cur := Vector2.ZERO
	var leg := 0
	var leg_t0 := 0
	var leg_from := Vector2.ZERO
	while t < up:
		await _frame(10)
		t += 10
		while leg < path.size() and t >= int(path[leg][0]):
			leg_from = Vector2(path[leg][1], path[leg][2])
			leg_t0 = int(path[leg][0])
			leg += 1
		if leg < path.size():
			var to := Vector2(path[leg][1], path[leg][2])
			var k := clampf(float(t - leg_t0) / maxf(1.0, float(int(path[leg][0]) - leg_t0)), 0.0, 1.0)
			var now := leg_from.lerp(to, k)
			if now != cur:
				cur = now
				_drag(0, p0 + cur)
		elif cur != leg_from:
			cur = leg_from
			_drag(0, p0 + cur)
	_ev(false, 0, p0 + cur)
	var a := 0
	while a < after:
		await _frame(10)
		a += 10
	return seen


## A swipe of `dist` game pixels over `ms`, rightwards and a little down.
func _swipe(dist: float, ms: int) -> Array:
	return [[0, 0, 0], [ms, dist, dist * 0.3]]


## His level, as his gear screen would have it (loot.gd derive sets his moves' level from it).
func _level(lv: int) -> void:
	M.loot.level = lv
	M.loot.derive()
	h.loadout.set_level(lv, false)


func _clear_waits() -> void:
	if h.roll != null:
		h.roll.cd = 0.0
		h.roll.mv = {}
	h._lunge_cd = 0.0
	if h.kit != null:
		for i in 3:
			h.kit.charges[i] = h.kit.max_charges[i]
			h.kit.cd[i] = 0.0


func _rest(secs: float) -> void:
	await _run(secs)
	_clear_waits()


## The nearest monster that is not a boss, awake, set at `at`.
func _foe_at(at: Vector2):
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite:
			best = m
			break
	if best == null:
		return null
	best.world = at
	best.seen = true
	best.state = "chase"
	best.life = best.max_life
	return best


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	T.fake_now = 100000
	Input.use_accumulated_input = false
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	# (no monster near: what the touches ask for is all that is read)
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	# (--shpart=pad: only the controller and the keys, switched on and off, for a quick look)
	if M._arg("shpart") == "pad":
		await _pad_keys(true)
		await _pad_keys(false)
	else:
		await _gestures_on()
		await _pad_keys(true)
		await _rolls()
		await _turned()
		await _off()
	print("SWIPEHOLD DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


# --- THE GESTURE, TOLD APART (two thumbs, AUTO AIM; ONE HAND) ---

func _gestures_on() -> void:
	_switch(true)
	M.set_class("warrior", true)
	h.first_levels = true
	_level(1)
	_open_ground()
	T.on = true
	T.set_mode("auto")
	await _run(0.3)
	_line(SH.on and h.move_open(0) and not h.move_open(2), "the switch on; a Warrior of level 1: his tap open, his swipe move not yet (it opens at 5)")
	# TAPS: lifted within 300 ms, moved under 10
	var wrong: Array = []
	var tried := 0
	for up in [30, 120, 240]:
		for mv in [0.0, 8.0]:
			tried += 1
			var got := await _gesture([[0, 0, 0], [mini(up, 40), mv, 0]], up)
			if got != ["quick"]:
				wrong.append([up, mv, got])
			_clear_waits()
	_line(wrong.is_empty(), "TAP: %d taps, lifted after 30 to 240 ms (from 250 ms a thumb kept still is a hold, as before), moved 0 to 8 game pixels: each only the quick attack%s" % [tried, "" if wrong.is_empty() else " WRONG %s" % str(wrong)])
	# HOLDS: kept down past 250 ms, moved under 18
	wrong = []
	tried = 0
	for up in [320, 700]:
		for mv in [0.0, 14.0]:
			tried += 1
			var got := await _gesture([[0, 0, 0], [200, mv, mv * 0.5]], up)
			if got != ["slow"]:
				wrong.append([up, mv, got])
			_clear_waits()
	# (a slow drag: 30 pixels over 600 ms; past 250 ms it had gone under 18, so it is a hold)
	tried += 1
	var slow_drag := await _gesture([[0, 0, 0], [600, 30, 0]], 900)
	if slow_drag != ["slow"]:
		wrong.append(["slow drag", slow_drag])
	_clear_waits()
	_line(wrong.is_empty(), "HOLD: %d holds, 320 to 700 ms, drifting 0 to 14 pixels, and a slow drag of 30 over 600 ms: each only the slow attack%s" % [tried, "" if wrong.is_empty() else " WRONG %s" % str(wrong)])
	# SWIPES: 18 pixels within 300 ms, let go before resting 150 ms
	wrong = []
	tried = 0
	for ms in [50, 140, 260]:
		for dist in [24.0, 60.0]:
			for linger in [0, 60, 120]:
				tried += 1
				var got := await _gesture(_swipe(dist, ms), ms + linger)
				if got != ["roll"]:
					wrong.append([ms, dist, linger, got])
				_clear_waits()
	# (a long swipe still moving when it is lifted, 120 pixels over 500 ms)
	tried += 1
	var long_swipe := await _gesture(_swipe(120, 500), 500)
	if long_swipe != ["roll"]:
		wrong.append(["long", long_swipe])
	_clear_waits()
	_line(wrong.is_empty(), "SWIPE: %d swipes, 24 to 120 pixels over 50 to 500 ms, lifted up to 120 ms after they stopped: each only the roll%s" % [tried, "" if wrong.is_empty() else " WRONG %s" % str(wrong)])
	# SWIPE+HOLD: a swipe, then kept down and still 150 ms or more
	wrong = []
	tried = 0
	for ms in [50, 140, 260]:
		for dist in [24.0, 60.0]:
			for rest in [220, 500]:
				tried += 1
				var got := await _gesture(_swipe(dist, ms), ms + rest)
				if got != ["swipehold"]:
					wrong.append([ms, dist, rest, got])
				_clear_waits()
	# (a thumb that swipes and then trembles 3 pixels as it rests is still resting)
	tried += 1
	var tremble := await _gesture([[0, 0, 0], [100, 40, 12], [200, 42, 13], [300, 40, 14]], 600)
	if tremble != ["swipehold"]:
		wrong.append(["tremble", tremble])
	_clear_waits()
	_line(wrong.is_empty(), "SWIPE+HOLD: %d swipes kept down 220 to 500 ms after they stopped (rest counted once the last 50 ms are still, so about 0.2 s), trembling or not: each only the swipe move%s" % [tried, "" if wrong.is_empty() else " WRONG %s" % str(wrong)])
	# its way: the way swiped
	_clear_waits()
	_level(5)
	var from: Vector2 = h.world
	seen = []
	var got_up := await _gesture([[0, 0, 0], [80, 0, -40]], 400, 0)
	var way: Vector2 = (h.auto_lunge - from) if h.auto_lunge != Vector2.INF else (h._lunge.get("to", from) - from if h._lunge is Dictionary else Vector2.ZERO)
	var screen_up: Vector2 = Iso.screen_dir_to_world(Vector2(0, -1))
	_line(got_up == ["swipehold"] and h.uses[2] >= 1 and way.normalized().dot(screen_up) > 0.9,
		"at level 5 a swipe up the screen, kept down: his Lunge, up the screen (%s; its way %.2f along the swipe)" % [str(got_up), way.normalized().dot(screen_up)])
	await _rest(1.0)
	_level(1)
	# ONE HAND: a swipe the roll; a tap within 350 ms of its lift the swipe move; a tap later the slow attack; a thumb kept down after a
	# swipe the stick
	T.set_mode("one")
	await _run(0.1)
	var o1 := await _gesture(_swipe(40, 100), 120, 400)
	_clear_waits()
	var o2 := await _gesture(_swipe(40, 100), 120, 150)
	var o2b := await _gesture([[0, 0, 0], [40, 0, 0]], 60, 400)
	var o2all := o2 + o2b
	_clear_waits()
	var o3 := await _gesture(_swipe(40, 100), 120, 700)
	var o3b := await _gesture([[0, 0, 0], [40, 0, 0]], 60, 400)
	_clear_waits()
	var stick_was := false
	seen = []
	var V: Vector2 = T.view_size()
	var p0 := Vector2(V.x * 0.72, V.y * 0.55)
	_ev(true, 0, p0)
	for k in 10:
		await _frame(10)
		_drag(0, p0 + Vector2(4.0 * (k + 1), 1.2 * (k + 1)))
	for k in 40:
		await _frame(10)
		stick_was = stick_was or T.stick["active"]
	_ev(false, 0, p0 + Vector2(40, 12))
	await _frame(10)
	var o4 := seen.duplicate()
	_line(o1 == ["roll"] and o2all == ["roll", "swipehold"] and o3 == ["roll"] and o3b == ["slow"] and stick_was and not o4.has("swipehold"),
		"ONE HAND: a swipe the roll %s; a tap 150 ms after it the swipe move %s; a tap 700 ms after it the slow attack, as before %s; a thumb kept down after a swipe the stick, no move %s %s" % [str(o1), str(o2all), str(o3 + o3b), str(stick_was), str(o4)])
	T.set_mode("auto")
	await _rest(0.3)


# --- A CONTROLLER'S A AND THE SPACE KEY ---

func _pad_keys(on: bool) -> void:
	_switch(on)
	M.set_class("warrior", true)
	h.first_levels = true
	_level(5)
	_open_ground()
	T.on = false
	await _run(0.3)
	var pad = M._pad
	var spot: Vector2 = h.world
	var res := {"pad": [], "key": []}
	for how in ["pad", "key"]:
		for frames in [1, 2, 3, 4, 5, 7, 9, 15]:
			# (back to the same open spot each time, full of mana: a leap or a roll carries him off the clear ground)
			h.world = spot
			h.mana = h.max_mana
			_clear_waits()
			await _run(0.15)
			var r0: int = h.roll.rolls if h.roll != null else 0
			var u0: int = h.uses[2]
			var first := ""
			for f in frames + 12:
				var down: bool = f < frames
				if how == "pad":
					pad.fake = {"axes": [0, 0, 0, 0, 0, 0], "buttons": ["A"] if down else []}
				else:
					if down:
						Input.action_press("lunge")
					else:
						Input.action_release("lunge")
				await M.get_tree().process_frame
				var r1: int = h.roll.rolls if h.roll != null else 0
				if first == "" and r1 > r0:
					first = "roll@%d" % f
				if first == "" and h.uses[2] > u0:
					first = "move@%d" % f
			var rolled: int = (h.roll.rolls if h.roll != null else 0) - r0
			res[how].append([frames, first, rolled, h.uses[2] - u0])
			await _rest(0.6)
		pad.fake = null
		Input.action_release("lunge")
	if on:
		# held under PRESS_HOLD (6 frames at 30 a second): a roll as it is let go; past it, the move as it is reached, no roll
		var ok := true
		for how in res:
			for row in res[how]:
				var frames: int = row[0]
				var want: String = ("roll@%d" % frames) if frames <= 6 else "move@%d" % 6
				if row[1] != want or (frames <= 6 and (row[2] != 1 or row[3] != 0)) or (frames > 6 and (row[2] != 0 or row[3] != 1)):
					ok = false
		_line(ok, "A CONTROLLER'S A and THE SPACE KEY, held 1 to 15 frames: under 0.2 s a roll as it is let go, from 0.2 s the swipe move as it is reached, never both (his swipe move open %s): pad %s, keys %s" % [str(h.move_open(2)), str(res["pad"]), str(res["key"])])
	else:
		var ok := true
		for how in res:
			for row in res[how]:
				if row[1] != "move@0" or row[2] != 0 or row[3] != 1:
					ok = false
		_line(ok, "SWITCH OFF: A and Space, held 1 to 15 frames, are the swipe move as they go down, as before, never a roll: pad %s, keys %s" % [str(res["pad"]), str(res["key"])])


# --- THE ROLL FROM LEVEL 1, EVERY CLASS ---

func _rolls() -> void:
	_switch(true)
	var rows: Array = []
	var all_ok := true
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		M.set_class(c, true)
		h.first_levels = true
		_level(1)
		h.life = h.max_life
		h.unhurt = false
		_open_ground()
		await _run(0.3)
		_clear_waits()
		var from: Vector2 = h.world
		var aim: Vector2 = from + Vector2(1, 0) * 3.0
		var u0: int = h.uses[2]
		h.auto_roll = aim
		await M.get_tree().process_frame
		var rolling: bool = h.roll != null and h.roll.active()
		await M.get_tree().process_frame
		await M.get_tree().process_frame
		var life0: float = h.life
		h.hurt(20.0, true)
		var safe: bool = is_equal_approx(h.life, life0)
		await _run(0.4)
		var went: float = h.world.distance_to(from)
		# (again at once: not before its wait)
		h.auto_roll = h.world + Vector2(-1, 0) * 3.0
		await M.get_tree().process_frame
		var again_soon: bool = h.roll.active() and h.roll.rolls > 1
		var life1: float = h.life
		h._invuln = 0.0
		h.hurt(20.0, true)
		var hurt_after: bool = h.life < life1
		await _run(1.3)
		h.auto_roll = h.world + Vector2(-1, 0) * 3.0
		await M.get_tree().process_frame
		var again_later: bool = h.roll.active()
		await _run(0.5)
		var ok: bool = rolling and safe and absf(went - 3.0) < 0.2 and not again_soon and hurt_after and again_later and h.uses[2] == u0 and not h.move_open(2)
		all_ok = all_ok and ok
		rows.append("%s: rolled %s, %.2f tiles, unharmed early %s, harmed after %s, not again at once %s, again after its wait %s, his swipe move unused %s" % [c, str(rolling), went, str(safe), str(hurt_after), str(not again_soon), str(again_later), str(h.uses[2] == u0)])
		h.life = h.max_life
	_line(all_ok, "THE ROLL FROM LEVEL 1, every class: %s" % "; ".join(rows))


# --- THE TALENTS THAT TURN IT ---

func _turned() -> void:
	_switch(true)
	# the stones in the trees
	var rows: Array = []
	var trees_ok := true
	for c in Talents.ROLL_TWIGS:
		var d: Dictionary = Talents.ROLL_TWIGS[c]
		var t: Dictionary = Talents.of(c, d["id"])
		var main_t: Dictionary = Talents.of(c, d["from"])
		var start: Array = Talents.starting(c)
		var p_before := Talents.take_problem(c, 50, start, d["id"])
		var p_after := Talents.take_problem(c, 50, start + [d["from"]], d["id"])
		var ok: bool = not t.is_empty() and t["from"] == [d["from"]] and (main_t["joined"] as Array).has(d["id"]) and Talents.ported(c, d["id"]) and p_before != "" and p_after == ""
		trees_ok = trees_ok and ok
		rows.append("%s's %s off %s ('%s' before it, '%s' after)" % [c, d["name"], d["from"], p_before, p_after])
	_line(trees_ok, "THE STONES: a twig in each tree, open once the talent it hangs on is taken: %s" % "; ".join(rows))
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		var d: Dictionary = Talents.ROLL_TWIGS[c]
		M.set_class(c, true)
		h.first_levels = true
		_level(10)
		h.life = h.max_life
		_open_ground()
		_take(Talents.starting(c) + [d["from"], d["id"]])
		await _run(0.3)
		_clear_waits()
		var from: Vector2 = h.world
		var way := Vector2(1, 0)
		var m = null
		match c:
			"warrior", "warlock", "brawler":
				m = _foe_at(from + way * 1.8)
			"ranger":
				m = _foe_at(from + way * 3.0 + Vector2(0, 2.5))
			"tinkerer":
				m = _foe_at(from + Vector2(0, 0.8))
		await M.get_tree().process_frame
		if m != null:
			m.world = m.world
		var life0: float = m.life if m != null else 0.0
		var spot0: Vector2 = m.world if m != null else Vector2.ZERO
		var shots0: int = h.kit.shots.size() if h.kit != null else 0
		h.auto_roll = from + way * 3.0
		var shot_seen := false
		var blink_at := -1.0
		var t := 0.0
		while t < 1.2:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if h.kit != null and h.kit.shots.size() > shots0:
				shot_seen = true
			if blink_at < 0.0 and h.world.distance_to(from) > 3.0:
				blink_at = t
		var hurt: bool = m != null and is_instance_valid(m) and (m.dead or m.life < life0)
		var what := ""
		var ok := false
		match c:
			"warrior":
				ok = h.roll.last_kind == "rollthrust" and hurt and h.world.distance_to(from) < 2.0
				what = "Running Thrust: the enemy 1.8 tiles on run through %s, he stopped at it (%.2f tiles on)" % [str(hurt), h.world.distance_to(from)]
			"ranger":
				ok = h.roll.last_kind == "rolltumble" and shot_seen
				what = "Tumble Shot: an arrow loosed coming up %s, the enemy hurt %s" % [str(shot_seen), str(hurt)]
			"mage":
				ok = h.roll.last_kind == "rollblink" and blink_at >= 0.0 and blink_at < 0.05 and absf(h.world.distance_to(from) - 3.5) < 0.2
				what = "Blink: 3.5 tiles on in the first frame (%.3f s), %.2f tiles" % [blink_at, h.world.distance_to(from)]
			"warlock":
				ok = h.roll.last_kind == "rollshadow" and m != null and m.curse_t > 0.0
				what = "Shadow Roll: the enemy rolled through Cursed (%.1f s)" % (m.curse_t if m != null else 0.0)
			"tinkerer":
				ok = h.roll.last_kind == "rollbomb" and hurt
				what = "Parting Gift: the enemy by where the roll began hurt by its bomb %s" % str(hurt)
			"brawler":
				var moved: float = m.world.distance_to(spot0) if m != null else 0.0
				ok = h.roll.last_kind == "rollshoulder" and hurt and moved > 0.5
				what = "Shoulder Roll: the enemy rolled through struck %s and thrown %.2f tiles" % [str(hurt), moved]
		_line(ok, "THE %s's ROLL TURNED: %s" % [c.to_upper(), what])
		if m != null and is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
		_take(Talents.starting(c))


# --- THE SWITCH OFF ---

func _off() -> void:
	_switch(false)
	M.set_class("warrior", true)
	h.first_levels = true
	_level(5)
	_open_ground()
	T.on = true
	T.set_mode("auto")
	await _run(0.3)
	_clear_waits()
	var r0: int = h.roll.rolls if h.roll != null else 0
	var tap := await _gesture([[0, 0, 0], [40, 0, 0]], 120)
	_clear_waits()
	var hold := await _gesture([[0, 0, 0]], 600)
	_clear_waits()
	var swipe := await _gesture(_swipe(40, 100), 140)
	_clear_waits()
	var swipe_kept := await _gesture(_swipe(40, 100), 600)
	_clear_waits()
	var stones := true
	for c in Talents.ROLL_TWIGS:
		stones = stones and Talents.of(c, Talents.ROLL_TWIGS[c]["id"]).is_empty() and not Talents.ported(c, Talents.ROLL_TWIGS[c]["id"])
	var r1: int = h.roll.rolls if h.roll != null else 0
	_line(tap == ["quick"] and hold == ["slow"] and swipe == ["evade"] and swipe_kept == ["slow"] and r1 == r0 and stones,
		"SWITCH OFF: a tap the quick attack %s, a hold the slow %s, a swipe the swipe move %s, a swipe kept down the slow attack as before %s; no roll (%d); no stone in any tree %s" % [str(tap), str(hold), str(swipe), str(swipe_kept), r1 - r0, str(stones)])
	T.on = false
	await _pad_keys(false)


# =====================================================================================================================
# HIS PICTURES (--only=swipeholdfilm --shots=<dir>): the switch on. Films, a picture a frame at 30 a second, for ffmpeg: the roll
# (roll/), the Warrior's Running Thrust (thrust/); and pictures: each class's swipe+hold move (sh_<class>_a, _b), each turned roll
# (turned_<class>), each tree with its stone (tree_<class>).

var _film_n := 0


func _grab(sub: String) -> void:
	await RenderingServer.frame_post_draw
	var img: Image = M.get_viewport().get_texture().get_image()
	img.save_png("%s/%s/f%04d.png" % [dir, sub, _film_n])
	_film_n += 1


func _pack_near(at: Vector2, count: int, far: float) -> Array:
	var got: Array = []
	for m in M._monsters.list:
		if got.size() >= count:
			break
		if is_instance_valid(m) and not m.dead and not m.boss and not m.elite and m.kind == "skeleton":
			got.append(m)
	for i in got.size():
		var a := -0.5 + i * 0.5
		var p: Vector2 = at + Vector2(cos(a), sin(a)) * far
		if h._clear(p.x, p.y):
			got[i].world = p
		else:
			got[i].world = at + Vector2(far, 0)
		got[i].seen = true
		got[i].state = "chase"
	return got


func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	_switch(true)
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	# (as on his phone: the touch HUD, SWIPE+HOLD on the move's button)
	T.on = true
	T.set_mode("auto")
	h.unhurt = true
	# (--filmpart=turned: only the turned rolls and the trees; --filmclass=<class>: only that class's)
	var part: String = M._arg("filmpart")
	var only_c: String = M._arg("filmclass")
	if part == "":
		# --- THE ROLL: the Warrior at level 1, a skeleton coming; he rolls aside, past it, back ---
		M.set_class("warrior", true)
		h.first_levels = true
		_level(1)
		_open_ground()
		await _run(0.5)
		var pack := _pack_near(h.world + Vector2(3.5, -0.5), 1, 0.3)
		DirAccess.make_dir_recursive_absolute(dir + "/roll")
		_film_n = 0
		var plan := {15: Vector2(0, 1), 65: Vector2(1, -0.4), 115: Vector2(-1, 0.2)}
		for f in 150:
			if plan.has(f):
				h.roll.cd = 0.0
				h.auto_roll = h.world + (plan[f] as Vector2).normalized() * 3.0
			await _grab("roll")
		for m in pack:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
		# --- THE RANGER'S ROLL, in his own roll's pictures (a few frames) ---
		M.set_class("ranger", true)
		h.first_levels = true
		_level(1)
		_open_ground()
		await _run(0.5)
		h.auto_roll = h.world + Vector2(1, 0.4).normalized() * 3.0
		await _run(0.12)
		await M._snap(dir + "/roll_ranger.png")
		await _run(0.6)
		# --- EACH CLASS'S SWIPE+HOLD MOVE, at level 10, two skeletons ahead ---
		for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
			M.set_class(c, true)
			h.first_levels = true
			_level(10)
			_open_ground()
			await _run(0.4)
			_clear_waits()
			var two := _pack_near(h.world + Vector2(3.5, 0), 2, 0.8)
			await _run(0.2)
			h.auto_lunge = h.world + Vector2(1, 0) * 4.0
			await _run(0.12)
			await M._snap("%s/sh_%s_a.png" % [dir, c])
			await _run(0.3)
			await M._snap("%s/sh_%s_b.png" % [dir, c])
			await _run(0.6)
			for m in two:
				m.world = Vector2(-50, -50)
				m.state = "sleep"
	# --- THE TURNED ROLLS: each class with its stone, a skeleton in the way ---
	for c in ["warrior", "ranger", "mage", "warlock", "tinkerer", "brawler"]:
		if only_c != "" and c != only_c:
			continue
		var td: Dictionary = Talents.ROLL_TWIGS[c]
		M.set_class(c, true)
		h.first_levels = true
		_level(10)
		_open_ground()
		_take(Talents.starting(c) + [td["from"], td["id"]])
		await _run(0.4)
		_clear_waits()
		var foes := _pack_near(h.world + Vector2(2.0, 0), 2, 0.6)
		await _run(0.1)
		if c == "warrior":
			DirAccess.make_dir_recursive_absolute(dir + "/thrust")
			_film_n = 0
			for f in 60:
				if f == 10:
					h.auto_roll = h.world + Vector2(1, 0) * 3.0
				await _grab("thrust")
		else:
			h.auto_roll = h.world + Vector2(1, 0) * 3.0
			await _run({"ranger": 0.3, "mage": 0.06, "tinkerer": 0.75}.get(c, 0.12))
		await M._snap("%s/turned_%s.png" % [dir, c])
		await _run(0.5)
		for m in foes:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
		# (his tree, his stone read)
		var inv = M._inv
		if not inv.visible:
			inv.toggle()
		inv._page = "talents"
		inv._tal.sel = td["id"]
		inv.queue_redraw()
		await _run(0.35)
		await M._snap("%s/tree_%s.png" % [dir, c])
		inv.toggle()
		await _run(0.2)
		_take(Talents.starting(c))
	print("SWIPEHOLD FILM DONE")


# =====================================================================================================================
# HIS TRY SWITCH (--only=swipetry --shots=<dir>, best with --phone=1266x585 --touch=1): the row TRY: SWIPE+HOLD in the pause panel
# (minimap.gd, main.gd flip_swipehold, swipe_hold.gd kept). A line a step (SWIPETRY nn OK or WRONG):
#   AS IT COMES: off, nothing kept; `--swipehold` over what is kept; a check run not held to what is kept.
#   THE ROW: in the pause panel, reading OFF; pressed with a finger, ON, and all the switch rules follows at once (the gesture, the
#     trees' stones, the HUD's and the guide's words, the guide's thumb); pressed again, OFF, and they follow back.
#   KEPT: pressed on, kept with the device beside the ATTACKS switch; the game started again, on; pressed off, kept off.
#   A STONE TAKEN, THE SWITCH TURNED OFF: it sleeps (kept, out of the count, nothing hangs on it), through a save and a reload; on
#     again it is back; its point spent elsewhere meanwhile, on again it goes and no point is lost.
#   OFF, THE GAME AS BEFORE: the switch-off steps of --only=swipehold, after the row turned it off.
# Pictures: try_pause_off.png, try_pause_on.png (the panel); try_guide_thumb_a/b/c.png (the fight guide's swipe+hold thumb).

## The pause panel's row, pressed as a finger (or with no finger, the mouse) presses it: its hit, or an empty Rect2 if none.
func _press_row(what: String) -> Rect2:
	var r := Rect2()
	for hh in M._mini._hits:
		if hh[1] == what:
			r = hh[0]
	if r.size.x <= 0.0:
		return r
	var at: Vector2 = M.get_viewport().get_final_transform() * ((r.get_center() + M._mini.position / 2.0) * 2.0)
	for down in [true, false]:
		if T.on:
			var e := InputEventScreenTouch.new()
			e.index = 3
			e.pressed = down
			e.position = at
			Input.parse_input_event(e)
		else:
			var e := InputEventMouseButton.new()
			e.button_index = MOUSE_BUTTON_LEFT
			e.pressed = down
			e.position = at
			e.global_position = at
			Input.parse_input_event(e)
		await M._wait(0.05)
	await M._wait(0.15)
	return r


## (for the pictures: no pointer resting on a button, as on a phone)
func _pointer_away() -> void:
	var e := InputEventMouseMotion.new()
	e.position = Vector2(2, 2)
	e.global_position = Vector2(2, 2)
	Input.parse_input_event(e)
	M.get_viewport().warp_mouse(Vector2(2, 2))


func _pause_open() -> void:
	M._mini.show_panel("pause")
	await M._wait(0.2)


func _pause_shut() -> void:
	M._mini.show_panel("")
	await M._wait(0.2)


## A swipe, and a swipe kept down: what the touches asked for, with two thumbs, AUTO AIM.
func _swipes() -> Array:
	T.on = true
	T.set_mode("auto")
	_clear_waits()
	var sw := await _gesture(_swipe(40, 100), 140)
	_clear_waits()
	var kept := await _gesture(_swipe(40, 100), 600)
	_clear_waits()
	return [sw, kept]


func try_switch(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	tag = "SWIPETRY"
	var finger: bool = T.on
	var was_kept := SH.kept()
	var cf0 := ConfigFile.new()
	cf0.load(SH.KEEP)
	var aim0: String = str(cf0.get_value("touch", "aim", "auto"))
	SH.keep(false)
	Input.use_accumulated_input = false
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	M._hud.floor_card = {}
	M.set_class("warrior", true)
	h.first_levels = true
	_level(5)
	# (his talents a list he could have, as a save is read: the checks' free Whirlwind is not one, and the switch turned reads them so)
	_take(Talents.clean("warrior", M.loot.talent_level(), h.talents))
	_open_ground()
	await _run(0.3)
	T.fake_now = 100000

	# AS IT COMES
	_line(not SH.on and not SH.at_start("", false) and SH.at_start("1", true) and not SH.at_start("0", true) and h.roll == null,
		"AS IT COMES: off (this run started off, with no --swipehold); nothing kept, a start reads off; --swipehold=1 on and =0 off over it; no roll made")

	# THE ROW, OFF
	await _pause_open()
	var hit := Rect2()
	for hh in M._mini._hits:
		if hh[1] == "swipehold":
			hit = hh[0]
	var clear := true
	for hh in M._mini._hits:
		if hh[1] != "swipehold" and (hh[0] as Rect2).intersects(hit):
			clear = false
	var aim_row := ""
	for hh in M._mini._hits:
		if hh[1] in ["aim", "maim"]:
			aim_row = hh[1]
	_line(M._mini.open == "pause" and hit.size.x > 100.0 and clear and SH.label() == "TRY: SWIPE+HOLD  OFF",
		"THE ROW: in the pause panel, %s by %s at %s, over no other button, beside the %s row: %s" % [hit.size.x, hit.size.y, hit.position, aim_row, SH.label()])
	_pointer_away()
	await M._wait(0.1)
	await M._snap(dir + "/try_pause_off.png")

	# PRESSED: ON, everything with it
	var pressed := await _press_row("swipehold")
	var stones := true
	for c in Talents.ROLL_TWIGS:
		stones = stones and not Talents.of(c, Talents.ROLL_TWIGS[c]["id"]).is_empty()
	var key_now: String = M.guide.press_name(2)
	var table_on: Array = M._mini._swipehold_help(M._mini.HELP_TOUCH if finger else M._mini.HELP).map(func(r): return "%s %s" % r)
	_line(table_on.has("ROLL swipe" if finger else "ROLL Space") and table_on.has("EVADE swipe + hold" if finger else "EVADE hold Space") and pressed.size.x > 0.0 and SH.on and SH.label() == "TRY: SWIPE+HOLD  ON" and M._mini.open == "pause" and stones and SH.kept()
		and key_now == ("SWIPE + HOLD" if finger else "HOLD SPACE") and M.guide._flick() == "flickhold",
		"PRESSED with a %s: %s, the panel still up, its table %s; a stone in every tree %s; the guide's words for the swipe move '%s', its thumb '%s'; kept %s" % ["finger" if finger else "mouse", SH.label(), str(table_on), str(stones), key_now, M.guide._flick(), str(SH.kept())])
	_pointer_away()
	await M._wait(0.1)
	await M._snap(dir + "/try_pause_on.png")
	await _pause_shut()
	var on_sw := await _swipes()
	var rolled: bool = h.roll != null and h.roll.rolls > 0
	_line(on_sw[0] == ["roll"] and on_sw[1] == ["swipehold"] and rolled,
		"ON AT ONCE: a swipe the roll %s (he rolled %s), a swipe kept down the swipe+hold %s" % [str(on_sw[0]), str(rolled), str(on_sw[1])])
	T.on = finger

	# KEPT: the game started again
	var cf := ConfigFile.new()
	cf.load(SH.KEEP)
	SH.on = false
	var restarted := SH.at_start("", false)
	SH.on = true
	_line(restarted and cf.get_value("try", "swipehold", false) == true and str(cf.get_value("touch", "aim", "")) == T.mode and SH.at_start("0", false) == false and SH.at_start("", true) == false,
		"KEPT: on in %s beside the ATTACKS switch (%s, as it was); the game started again, on %s; --swipehold=0 still over it; a check run not held to it" % [SH.KEEP, str(cf.get_value("touch", "aim", "")), str(restarted)])

	# PRESSED AGAIN: OFF, everything back
	await _pause_open()
	await _press_row("swipehold")
	var no_stones := true
	for c in Talents.ROLL_TWIGS:
		no_stones = no_stones and Talents.of(c, Talents.ROLL_TWIGS[c]["id"]).is_empty()
	key_now = M.guide.press_name(2)
	var table_off: Array = M._mini._swipehold_help(M._mini.HELP_TOUCH)
	SH.on = true
	var restarted_off := SH.at_start("", false)
	SH.on = false
	_line(table_off == M._mini.HELP_TOUCH and not SH.on and SH.label() == "TRY: SWIPE+HOLD  OFF" and not SH.kept() and not restarted_off and no_stones and key_now == ("SWIPE" if finger else "SPACE") and M.guide._flick() == "flick",
		"PRESSED AGAIN: %s, the table as it was; no stone in any tree %s; the guide's words '%s', its thumb '%s'; kept off, the game started again off %s" % [SH.label(), str(no_stones), key_now, M.guide._flick(), str(not restarted_off)])
	await _pause_shut()
	var off_sw := await _swipes()
	_line(off_sw[0] == ["evade"] and off_sw[1] == ["slow"] and (h.roll == null or not h.roll.active()),
		"OFF AT ONCE: a swipe the swipe move %s, a swipe kept down the slow attack, as before %s; no roll" % [str(off_sw[0]), str(off_sw[1])])
	T.on = finger

	# A STONE TAKEN, THE SWITCH TURNED OFF
	M.set_swipehold(true)
	_level(15)
	var lv: int = M.loot.talent_level()
	var start: Array = Talents.starting("warrior")
	# (a list he could have: made safe as a save is read; the checks' free Whirlwind is not one)
	_take(Talents.clean("warrior", lv, start + ["thickskin", "rollthrust"]))
	var took: bool = h.talents.has("thickskin") and h.talents.has("rollthrust")
	var spent_on := Talents.spent("warrior", h.talents)
	M.set_swipehold(false)
	var spent_off := Talents.spent("warrior", h.talents)
	var undo_ok := Talents.unlearn_problem("warrior", h.talents, "thickskin")
	var saved = JSON.parse_string(JSON.stringify(preload("res://scripts/save.gd").run_of(M)))
	var reread: Array = Talents.clean("warrior", lv, saved.get("talents"))
	var asleep_ok: bool = took and h.talents.has("rollthrust") and spent_off == spent_on - 1 and undo_ok == "" and Talents.of("warrior", "rollthrust").is_empty() and reread.has("rollthrust")
	M.set_swipehold(true)
	var back: bool = h.talents.has("rollthrust") and Talents.spent("warrior", h.talents) == spent_on
	_line(asleep_ok and back,
		"A STONE TAKEN, THE SWITCH OFF: Running Thrust kept, asleep (%s), out of the count (%d points spent, %d off), Thick Skin free to undo ('%s'), kept through a save and a reload %s; on again it is back %s" % [str(h.talents.has("rollthrust")), spent_on, spent_off, undo_ok, str(reread.has("rollthrust")), str(back)])
	# (its point spent elsewhere while it sleeps, every point spent: on again it goes, the rest kept, no point lost)
	M.set_swipehold(false)
	var tree: Array = Talents.tree("warrior")["talents"]
	var more := true
	while more:
		more = false
		for t in tree:
			if Talents.take_problem("warrior", lv, h.talents, t["id"]) == "":
				h.talents.append(t["id"])
				more = true
				break
	h.talents_changed()
	var full_off: bool = Talents.spent("warrior", h.talents) == Talents.points(lv)
	var others: Array = h.talents.filter(func(x): return x != "rollthrust")
	M.set_swipehold(true)
	var others_kept := true
	for x in others:
		others_kept = others_kept and h.talents.has(x)
	_line(full_off and not h.talents.has("rollthrust") and others_kept and Talents.spent("warrior", h.talents) == Talents.points(lv),
		"ITS POINT SPENT ELSEWHERE while it slept (all %d spent %s): on again Running Thrust goes %s, the rest kept %s, %d of %d points spent: none lost" % [Talents.points(lv), str(full_off), str(not h.talents.has("rollthrust")), str(others_kept), Talents.spent("warrior", h.talents), Talents.points(lv)])
	_take(start)

	# THE GUIDE'S THUMB, SWIPE+HOLD ON: the fight lesson's swipe line
	await _guide_thumb()

	# OFF, THE GAME AS BEFORE: the row pressed off, then the switch-off steps of --only=swipehold
	_level(5)
	await _pause_open()
	if SH.on:
		await _press_row("swipehold")
	await _pause_shut()
	_line(not SH.on and not SH.kept(), "OFF by the row again, kept off: the game as before, below")
	await _off()
	T.on = finger
	SH.keep(was_kept)
	if T.MODES.has(aim0):
		T.set_mode(aim0)
	print("SWIPETRY DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


## The fight lesson, its tap and hold done, its swipe line next: the swipe move's thumb, a flick then kept down (switch on), pictured
## through its turn; and the switch off, the plain flick, as before.
func _guide_thumb() -> void:
	var G = M.guide
	var L = M.loot
	var keep_t: bool = T.on
	T.on = true
	M.set_swipehold(true)
	L.taught = false
	h.practice = false
	_level(10)
	h.unhurt = true
	var foe = _foe_at(M._free_near(h.world + Vector2(2.0, 0.0)))
	if foe != null:
		foe.speed = 0.0
		foe.max_life = 100000.0
		foe.life = 100000.0
	G.met = true
	G.quick = true
	G.slow = true
	G.evade = false
	h.uses = [1, 1, 0]
	h.walked = 5.0
	await M._wait(0.4)
	G.banner()
	var kind_on: String = G.gesture.get("kind", "")
	var how_on := ""
	var b: Dictionary = G.banner()
	for l in b.get("lines", []):
		if l["id"] == "evade":
			how_on = l["how"]
	# (its turn of 1.67 s drawn at three moments: the flick going; the thumb kept down, the ring filling; the ring full)
	for shot in [["a", 0.13], ["b", 0.58], ["c", 1.17]]:
		T.ghost_clock = shot[1]
		await M._wait(0.1)
		await M._snap(dir + "/try_guide_thumb_%s.png" % shot[0])
	T.ghost_clock = -1.0
	M.set_swipehold(false)
	await M._wait(0.1)
	G.banner()
	var kind_off: String = G.gesture.get("kind", "")
	_line(kind_on == "flickhold" and how_on == "SWIPE + HOLD" and kind_off == "flick",
		"THE GUIDE'S THUMB: the fight lesson's swipe line '%s', its thumb '%s' (a flick, then kept down); the switch off, '%s' as before" % [how_on, kind_on, kind_off])
	if foe != null and is_instance_valid(foe):
		foe.world = Vector2(-50, -50)
		foe.state = "sleep"
	h.uses = [0, 0, 0]
	L.taught = true
	h.unhurt = false
	T.on = keep_t
