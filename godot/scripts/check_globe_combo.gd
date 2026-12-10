## THE GLOBE COMBO, PLAYED (heroes/brawler4.gd, on for the check: `--only=globecombo --globecombo=1 --shots=<dir>`). On floor 2 with
## three skeletons held before him: nine taps, a jab, a cross and a hook, each thrown only on its globe's third tap, the globe shown
## 1/3, 2/3, full; tap, tap, hold, a kick on the hold, its globe a kick globe; the row full and played, kept, the next tap empties it
## and begins the first again; a swipe after punch, punch and kick globes the leaping spinning kick (the last), the two punch globes
## kept; a second the jumping uppercut, throwing up what it hits; two punch globes, a swipe the uppercut; two kick globes, the
## spinning kick; a globe part filled emptied by a swipe; none full, the hop; quick taps on the screen (a press of one frame
## each) never lost; and each talent and unique that touches his globes as it works with it on. `--only=globecombofilm --film=combo`
## or `--film=kick`: the films for him (best with `--write-movie`), the presses named on the screen.
extends RefCounted

const Talents := preload("res://scripts/talents.gd")
const B2 := preload("res://scripts/heroes/brawler2.gd")
const B3 := preload("res://scripts/heroes/brawler3.gd")
const B4 := preload("res://scripts/heroes/brawler4.gd")

var M
var h
var K
var dir := ""
var n := 0
var bad: Array = []
var shot := 0
var pack: Array = []
var home := Vector2.ZERO
var way := Vector2.RIGHT
## (each move begun, in order, since `moves` was last emptied)
var moves: Array = []
var _plays := 0
## (the film's words on the screen)
var _say: Label
var _cap: Label
var _say_t := 0.0


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("GLOBECOMBO %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _snap(name: String) -> void:
	shot += 1
	await M._snap("%s/g%02d_%s.png" % [dir, shot, name])


static func _hold(m) -> void:
	if not is_instance_valid(m) or m.dead:
		return
	m.speed = 0.0
	m.state = "recover"
	m._t = 1e9
	m._cd = 1e9


func _keep() -> void:
	for m in pack:
		if is_instance_valid(m) and not m.dead:
			m.life = maxf(m.life, 1.0)
			if m.stun_t <= 0.0 and m.pop <= 0.0:
				_hold(m)


## One frame: him kept alive, the three held, each move begun noted, the film's words faded.
func _tick() -> void:
	await M.get_tree().process_frame
	var dt: float = M.get_process_delta_time()
	h.life = h.max_life
	h.mana = h.max_mana
	_keep()
	if K._plays != _plays and not K.mv.is_empty():
		_plays = K._plays
		moves.append(K.mv["id"])
	if _say != null:
		_say_t -= dt
		_say.modulate.a = clampf(_say_t / 0.25, 0.0, 1.0)


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await _tick()
		t += M.get_process_delta_time()
		if until.is_valid() and until.call():
			return true
	return not until.is_valid()


func _open_way(at: Vector2) -> Vector2:
	for a in 16:
		var w := Vector2(cos(a * PI / 8.0), sin(a * PI / 8.0))
		var clear := true
		for st in range(1, 10):
			var p: Vector2 = at + w * st
			if not h._clear(p.x, p.y):
				clear = false
				break
		if clear:
			return w
	return Vector2(1, 0)


func _put(m, at: Vector2) -> void:
	m.world = at
	m.stun_t = 0.0
	m.pop = 0.0
	m.thrown = {}
	m._place()
	_hold(m)


## All set as it was: him home, A `a` tiles before him, B and C off to the sides `b` tiles out; his combo empty, his jump ready.
func _reset(a: float, b := 12.0) -> void:
	h.world = home
	h._place()
	h._turn(way)
	K._clear_own()
	K.charges[2] = 1
	K.cd[2] = 0.0
	var left := Vector2(way.y, -way.x)
	_put(pack[0], home + way * a)
	_put(pack[1], home + way * b + left * 1.2)
	_put(pack[2], home + way * b - left * 1.2)
	for m in pack:
		m.max_life = 100000.0
		m.life = 100000.0
	moves = []
	_plays = K._plays


func _press(what: String, at := Vector2.INF) -> void:
	if what == "tap":
		h.auto_attack = true
	elif what == "hold":
		h.auto_whirl = true
	elif what == "swipe":
		h.auto_lunge = at
	if _say != null:
		_say.text = what.to_upper()
		_say_t = 0.6
	await _tick()
	await _tick()


func _played() -> bool:
	return K.mv.is_empty() and K.queue.is_empty() and (K._waiting as Array).is_empty()


## The globe being filled as he sees it now, and as the kit has it: [thirds, shown fill].
func _shown() -> Array:
	var look = K.look
	return [K.thirds, float(look._third_shown) if look != null else -1.0]


func run(main, hero, d: String, film := false) -> void:
	M = main
	h = hero
	dir = d
	B2.on = true
	B4.on = true
	Talents._b2_tree = {}
	M.set_class("brawler", true)
	M.loot.level = 30
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M.loot.level = 50
	M.loot.derive()
	K = h.kit
	h.walked = 5.0
	home = h.world
	way = _open_way(home)
	var near: Array = []
	for m in M._monsters.list:
		# (none shut in a cell of the row nor chained: out of his reach wherever it is set)
		if is_instance_valid(m) and not m.dead and not m.elite and not m.boss and m.get("held_in") != true and m.get("chained") != 1:
			near.append(m)
	# (skeletons first, plain ones (no champion's name over them) first, then the nearest)
	var rank := func(m) -> float:
		return (0.0 if m.kind == "skeleton" else 1000.0) + (0.0 if not m.champion and m.title == "" else 500.0) + m.world.distance_to(home)
	near.sort_custom(func(a, b) -> bool: return rank.call(a) < rank.call(b))
	pack = near.slice(0, 3)
	for o in M._monsters.list:
		if is_instance_valid(o) and not pack.has(o):
			o.queue_free()
	if pack.size() < 3:
		_line(false, "floor 2 has no three skeletons to set out")
		return
	h.talents = []
	if film:
		await _film(str(M._arg("film")))
	else:
		await _checks()
	B4.on = false
	Talents._b2_tree = {}
	print("GLOBECOMBO DONE %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else ": " + str(bad)])


func _checks() -> void:
	var A = pack[0]
	# --- NINE TAPS: a globe filled in thirds, its punch on the third tap: jab, cross, hook ---
	_reset(1.6)
	await _run(0.3)
	var steps: Array = []
	var ok := true
	for k in 9:
		await _press("tap")
		await _run(0.25)
		var s := _shown()
		var place: int = k / 3
		var want_t: int = (k + 1) % 3
		var want_moves: int = place + (1 if want_t == 0 else 0)
		var started: int = moves.size() + K.queue.size()
		steps.append("%d:%s/%.2f,%d lit,%d thrown" % [k + 1, s[0], s[1], K.globes.size(), started])
		var shown_ok: bool = want_t == 0 or absf(float(s[1]) - float(want_t) / 3.0) < 0.02
		ok = ok and int(s[0]) == want_t and started == want_moves and K.globes.size() == want_moves and shown_ok
		if k == 0:
			await _snap("tap1_one_third")
		elif k == 1:
			await _snap("tap2_two_thirds")
		elif k == 2:
			await _snap("tap3_full_jab")
	await _run(4.0, func(): return _played())
	_line(ok and moves == ["jab", "cross", "hook"] and K.globes == ["punch", "punch", "punch"],
		"nine taps: %s; each thrown on its globe's third tap (%s); globes %s" % [moves, ", ".join(steps), K.globes])
	# --- THE ROW FULL: kept, then the next tap empties it and begins the first globe ---
	await _run(1.5)
	var kept: Array = K.globes.duplicate()
	await _snap("row_full_kept")
	await _press("tap")
	await _run(0.1)
	_line(kept == ["punch", "punch", "punch"] and K.globes.is_empty() and K.thirds == 1 and moves.size() == 3,
		"the row full and played: kept 1.5 s after (%s); a tap then empties it and fills the first globe a third (globes %s, thirds %d, nothing thrown: %s)" % [kept, K.globes, K.thirds, moves])
	# --- KEEP: nothing pressed, they go out; a globe part filled empties after PART ---
	await _run(B4.PART + 0.2)
	var part_gone: bool = K.thirds == 0
	_reset(1.6)
	K.globes = ["punch"]
	K.row = ["jab"]
	await _run(B2.KEEP + 0.3)
	_line(part_gone and K.globes.is_empty(), "a third left alone emptied after %.1f s (%s); lit globes out after %.0f s (%s)" % [B4.PART, part_gone, B2.KEEP, K.globes])
	# --- TAP, TAP, HOLD: the kick on the hold, a kick globe ---
	_reset(1.6)
	await _run(0.3)
	await _press("tap")
	await _press("tap")
	await _run(0.2)
	var before_hold: Array = [K.thirds, moves.duplicate()]
	await _press("hold")
	var on_hold: Array = moves.duplicate()
	await _run(0.1)
	await _snap("tap_tap_hold_kick")
	await _run(3.0, func(): return _played())
	_line(before_hold == [2, []] and on_hold == ["roundkick"] and K.globes == ["kick"] and K.thirds == 0 and moves == ["roundkick"],
		"tap, tap, hold: two thirds and nothing thrown (%s), the hold a kick at once (%s), the globe a kick globe (%s)" % [before_hold, on_hold, K.globes])
	# (KICKS BY GLOBE, ELBOW BACK: the second globe's kick the push kick; a punch globe straight after a kick globe the spinning elbow)
	await _press("hold")
	await _run(3.0, func(): return _played())
	await _press("tap")
	await _press("tap")
	await _press("tap")
	await _run(3.0, func(): return _played())
	_line(moves == ["roundkick", "push", "elbow"] and K.globes == ["kick", "kick", "punch"],
		"hold, hold, three taps: %s (the second kick the push kick, the third globe's punch after a kick the spinning elbow); globes %s" % [moves, K.globes])
	await _kicks_by_globe()
	# --- PRESSES WHILE A MOVE PLAYS: kept, the globes fill, the moves after ---
	_reset(1.6)
	await _run(0.3)
	for k in 3:
		await _press("tap")
	var mid: Array = []
	await _press("tap")
	await _press("tap")
	await _press("hold")
	mid = [K.globes.duplicate(), K.mv.get("id", "-"), K.queue.map(func(q): return q["id"])]
	await _run(5.0, func(): return _played())
	_line(mid[0] == ["punch", "kick"] and mid[1] == "jab" and mid[2] == ["push"] and moves == ["jab", "push"],
		"in the jab, tap, tap, hold: the second globe a kick globe at once (%s), the kick waiting its turn (%s), then played: %s" % [mid[0], mid[2], moves])
	# --- THE SWIPE: the last globe filled, the others kept ---
	_reset(4.5)
	await _run(0.3)
	for k in 6:
		await _press("tap")
	await _press("hold")
	await _run(6.0, func(): return _played())
	var row0: Array = K.globes.duplicate()
	var row_moves: Array = moves.duplicate()
	_put(A, home + way * 4.5)
	h.world = home
	h._place()
	await _run(0.2)
	moves = []
	await _press("swipe", A.world)
	var first: String = K.mv.get("id", "-")
	var left1: Array = K.globes.duplicate()
	await _run(0.3)
	await _snap("swipe1_spinning_kick")
	await _run(3.0, func(): return _played())
	_put(A, h.world + way * 4.0)
	K.charges[2] = 1
	K.cd[2] = 0.0
	await _run(0.2)
	await _press("swipe", A.world)
	var second: String = K.mv.get("id", "-")
	var left2: Array = K.globes.duplicate()
	await _run(0.3)
	await _snap("swipe2_uppercut")
	await _run(3.0, func(): return _played())
	_line(row_moves == ["jab", "cross", "spinkick"] and row0 == ["punch", "punch", "kick"] and first == "spinkickClose" and left1 == ["punch", "punch"] and second == "uppercut" and left2 == ["punch"],
		"punch, punch, kick globes (%s, %s): a swipe the leaping spinning kick (%s), left lit %s; a second the jumping uppercut (%s), left lit %s" % [row0, row_moves, first, left1, second, left2])
	await _jump_attacks()
	# (a globe part filled at the swipe: emptied; the next globe filled after the swipe the one freed: its place's punch)
	_reset(4.5)
	await _run(0.3)
	for k in 4:
		await _press("tap")
	await _run(2.0, func(): return _played())
	var t_before: int = K.thirds
	K.charges[2] = 1
	await _press("swipe", A.world)
	var t_after: int = K.thirds
	await _run(3.0, func(): return _played())
	moves = []
	for k in 3:
		await _press("tap")
	await _run(3.0, func(): return _played())
	_line(t_before == 1 and t_after == 0 and moves == ["jab"] and K.globes == ["punch"],
		"a third filled at the swipe: emptied by it (%d to %d); the globe it spent filled again by three taps: %s, globes %s" % [t_before, t_after, moves, K.globes])
	# (none full: the hop as before)
	_reset(4.5)
	await _run(0.3)
	await _press("swipe", home - way * 2.0)
	var hop: bool = not K.mv.is_empty() and K.mv["id"] == "dodge"
	await _run(3.0, func(): return _played())
	_line(hop and K.globes.is_empty(), "a swipe with no globe full: the hop (%s), no globe (%s)" % [hop, K.globes])
	await _phone_taps()
	await _talents()


# =====================================================================================================================
# THE OLD JUMP ATTACKS BACK (his words of 10 Dec 2026: “I’d like to put the old jump attacks into the combos.  The spinning kick and
# the uppercut”): a swipe spending a punch globe the jumping uppercut, a kick globe the leaping spinning kick

## `seq` pressed, played out, then a swipe at A `far` tiles off: [the move it made, A struck, A thrown up, globes left, jump left].
func _swipe_after(seq: Array, far: float) -> Array:
	var A = pack[0]
	_reset(1.6)
	await _run(0.3)
	for what in seq:
		await _press(what)
		if what == "hold" or K.thirds == 0:
			await _run(4.0, func(): return _played())
	await _run(4.0, func(): return _played())
	_put(A, h.world + way * far)
	A.stagger_cd = 0.0
	await _run(0.2)
	var a0: float = A.life
	await _press("swipe", A.world)
	var o := {"id": K.mv.get("id", "-"), "up": false}
	await _run(3.0, func():
		for u in K.up:
			if u["m"] == A:
				o["up"] = true
		return _played())
	return [o["id"], A.life < a0, o["up"], K.globes.duplicate(), int(K.charges[2]), float(K.cd[2])]


func _jump_attacks() -> void:
	var T3 := ["tap", "tap", "tap"]
	var r: Array = await _swipe_after(T3 + T3, 2.5)
	await _snap("swipe_two_punch_uppercut")
	_line(r[0] == "uppercut" and r[1] and r[2] and r[3] == ["punch"] and r[4] == 0,
		"two punch globes, a swipe: the %s, struck (%s), thrown up (%s), one globe left %s, his jump spent (%d left)" % r.slice(0, 5))
	r = await _swipe_after(["hold", "hold"], 3.5)
	_line(r[0] == "spinkickClose" and r[1] and r[3] == ["kick"] and r[4] == 0,
		"two kick globes, a swipe: the %s (the leaping spinning kick), struck (%s), one globe left %s, his jump spent (%d left)" % [r[0], r[1], r[3], r[4]])
	# (Stoke: a jump attack that lands takes two seconds off his jump's wait; Thunder Knee: the leaping spinning kick cracks with it)
	h.talents = []
	var plain: Array = await _swipe_after(["tap", "tap", "tap"], 2.5)
	h.talents = ["vstoke"]
	r = await _swipe_after(["tap", "tap", "tap"], 2.5)
	h.talents = []
	var gain: float = float(plain[5]) - float(r[5])
	_line(r[0] == "uppercut" and r[1] and absf(gain - 2.0) < 0.5,
		"Stoke: the uppercut lands (%s), his jump's wait %.1f s against %.1f s without it" % [r[1], float(r[5]), float(plain[5])])


# =====================================================================================================================
# KICKS BY GLOBE, ELBOW BACK (his pick of 10 Dec 2026, “Kicks by globe, elbow back (Recommended)”): a hold's kick by its globe's
# place in the row, the round kick, the push kick, the spinning kick, on the ground; a punch globe straight after a kick globe the
# spinning elbow

## `seq` pressed ("tap" a third, "hold" a kick globe), each globe's move let play out before the next press; [moves, globes].
func _row(seq: Array) -> Array:
	_reset(1.6)
	await _run(0.3)
	for what in seq:
		await _press(what)
		if what == "hold" or K.thirds == 0:
			await _run(4.0, func(): return _played())
	await _run(4.0, func(): return _played())
	return [moves.duplicate(), K.globes.duplicate()]


func _kicks_by_globe() -> void:
	var T3 := ["tap", "tap", "tap"]
	# (three holds: each its own kick, on the ground, his jump not spent, the spinning kick a move of the row)
	_reset(1.6)
	await _run(0.3)
	var ground := true
	var spin := {"b4": false}
	for k in 3:
		await _press("hold")
		await _run(4.0, func():
			if not K.mv.is_empty() and K.mv["id"] == "spinkick":
				spin["b4"] = bool(spin["b4"]) or K.mv.get("b4", false)
			return _played())
		ground = ground and int(K.charges[2]) == 1
	_line(moves == ["roundkick", "push", "spinkick"] and K.globes == ["kick", "kick", "kick"] and ground and bool(spin["b4"]),
		"hold, hold, hold: %s, globes %s; his jump not spent (%s), the spinning kick a kick of the row on the ground (%s)" % [moves, K.globes, ground, spin["b4"]])
	var r: Array = await _row(T3 + ["hold"] + T3)
	_line(r[0] == ["jab", "push", "elbow"] and r[1] == ["punch", "kick", "punch"],
		"three taps, hold, three taps: %s (the second globe's kick the push kick, the spinning elbow straight after it), globes %s" % r)
	r = await _row(["hold"] + T3 + ["hold"])
	_line(r[0] == ["roundkick", "elbow", "spinkick"] and r[1] == ["kick", "punch", "kick"],
		"hold, three taps, hold: %s (the elbow for the cross after the kick, the third globe's kick the spinning kick), globes %s" % r)
	r = await _row(T3 + T3 + ["hold"])
	_line(r[0] == ["jab", "cross", "spinkick"], "six taps, hold: %s (the kick by its place, the third's the spinning kick)" % [r[0]])
	r = await _row(T3 + ["hold", "hold"])
	_line(r[0] == ["jab", "push", "spinkick"], "three taps, hold, hold: %s (each kick by its globe's place: the push kick the second, the spinning kick the third)" % [r[0]])
	r = await _row(T3 + T3 + T3)
	_line(r[0] == ["jab", "cross", "hook"], "nine taps still: %s" % [r[0]])


## KICKS BY GLOBE, ELBOW BACK, the film for him (`--only=globecombofilm --film=kicks --frames=1`): four combos on the three, each
## named on the screen as it is pressed, each globe's move named as it begins. `--film=jumps`: the old jump attacks back, a swipe
## after two punch globes, after two kick globes, and a combo of the kicks film.
func _film_kicks(jumps := false) -> void:
	var names := {"jab": "JAB", "cross": "CROSS", "hook": "HOOK", "elbow": "SPINNING ELBOW", "roundkick": "ROUND KICK",
		"push": "PUSH KICK", "spinkick": "SPINNING KICK", "knee": "KNEE", "uppercut": "JUMPING UPPERCUT",
		"spinkickClose": "LEAPING SPINNING KICK", "dodge": "HOP"}
	var combos := [
		["HOLD, HOLD, HOLD", ["hold", "hold", "hold"]],
		["TAP x3, HOLD, TAP x3", ["tap", "tap", "tap", "hold", "tap", "tap", "tap"]],
		["HOLD, TAP x3, HOLD", ["hold", "tap", "tap", "tap", "hold"]],
		["TAP x9", ["tap", "tap", "tap", "tap", "tap", "tap", "tap", "tap", "tap"]],
	]
	if jumps:
		combos = [
			["TAP x6, SWIPE", ["tap", "tap", "tap", "tap", "tap", "tap", "swipe"]],
			["HOLD, HOLD, SWIPE", ["hold", "hold", "swipe"]],
			["TAP x3, HOLD, TAP x3", ["tap", "tap", "tap", "hold", "tap", "tap", "tap"]],
		]
	var left := Vector2(way.y, -way.x)
	var seen := {"n": 0, "names": []}
	var name_new := func(head: String) -> void:
		while moves.size() > int(seen["n"]):
			(seen["names"] as Array).append(names.get(moves[int(seen["n"])], moves[int(seen["n"])]))
			seen["n"] = int(seen["n"]) + 1
		_cap.text = "%s\n%s" % [head, ", ".join(seen["names"])]
	# (the words bigger, on two lines: what is pressed, then each globe's move as it begins)
	var vs: Vector2 = M.get_viewport().get_visible_rect().size
	_cap.add_theme_font_size_override("font_size", 17)
	_cap.size = Vector2(1200, 60)
	_cap.position = Vector2(vs.x / 2.0 - 600.0, vs.y / 2.0 - 175.0)
	for c in combos:
		# (the three set out before him again where he stands, as a fight goes on)
		_put(pack[0], h.world + way * 1.5)
		_put(pack[1], h.world + way * 2.6 + left * 1.1)
		_put(pack[2], h.world + way * 2.6 - left * 1.1)
		seen["n"] = moves.size()
		seen["names"] = []
		var head: String = c[0]
		_cap.text = head
		K.charges[2] = 1
		K.cd[2] = 0.0
		# (each combo from no globes lit, as after KEEP: a globe the last swipe left lit would take the first place)
		K.globes = []
		K.row = []
		K.thirds = 0
		await _run(0.9)
		for what in c[1]:
			# (the swipe at the one before him, set a little off so the leap shows)
			if what == "swipe":
				_put(pack[0], h.world + way * 2.6)
				await _run(0.3)
			await _press(what, pack[0].world if what == "swipe" else Vector2.INF)
			await _run(0.22 if what == "tap" else 0.3, func():
				name_new.call(head)
				return false)
			# (each globe's move let play out near its end before the next globe is pressed, as he would)
			if what == "hold" or (what == "tap" and K.thirds == 0):
				await _run(3.0, func():
					name_new.call(head)
					return K.mv.is_empty() or float(K.mv["f"]) >= float(K.R[K.mv["id"]]["long"]) - 8.0)
		await _run(4.0, func():
			name_new.call(head)
			return _played())
		await _run(1.4)


# =====================================================================================================================
# TAPS ON A PHONE: real touches, each down one frame, many in a row

var _finger := Vector2.ZERO


func _touch(down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = _finger
	e.pressed = down
	Input.parse_input_event(e)


func _pick_finger() -> bool:
	var T = M._touch
	if T == null:
		return false
	var vs: Vector2 = M.get_viewport().get_visible_rect().size
	for p in [Vector2(0.82, 0.30), Vector2(0.75, 0.22), Vector2(0.88, 0.45), Vector2(0.70, 0.40), Vector2(0.80, 0.60)]:
		var at: Vector2 = vs * p
		var g: Vector2 = at / 2.0
		if not T._is_ui(g) and T._monster_at(g) == null and not T._self_touch(h, g):
			_finger = at
			return true
	return false


## `count` taps, one every `every` frames, each down one frame; then played out. {presses: the presses of "attack" seen, moves}.
func _tap_run(count: int, every: int) -> Dictionary:
	var presses := 0
	var was := false
	var made := 0
	var f := 0
	var up := false
	moves = []
	_plays = K._plays
	var left := 20.0
	while left > 0.0:
		if up:
			_touch(false)
			up = false
		elif made < count and f % every == 0:
			_touch(true)
			up = true
			made += 1
		await _tick()
		left -= M.get_process_delta_time()
		f += 1
		var pressed: bool = Input.is_action_pressed("attack")
		if pressed and not was:
			presses += 1
		was = pressed
		if made >= count and not up and _played():
			break
	return {"presses": presses, "moves": moves.duplicate()}


func _phone_taps() -> void:
	var T = M._touch
	if T == null:
		_line(false, "phone taps: no touch")
		return
	var mode0: String = T.mode
	T.mode = "auto"
	T.on = true
	h.talents = []
	_reset(1.6)
	await _run(0.3)
	if not _pick_finger():
		_line(false, "phone taps: no clear place on the screen for a finger")
		T.mode = mode0
		return
	for every in [3, 4, 6]:
		_reset(1.6)
		await _run(0.3)
		var r: Dictionary = await _tap_run(9, every)
		_line(r["presses"] == 9 and r["moves"] == ["jab", "cross", "hook"] and K.globes == ["punch", "punch", "punch"] and K.thirds == 0,
			"phone, nine taps a tap every %d frames (%d presses seen): %s; globes %s" % [every, r["presses"], r["moves"], K.globes])
	_reset(1.6)
	await _run(0.3)
	var r2: Dictionary = await _tap_run(14, 3)
	_line(r2["presses"] == 14 and r2["moves"] == ["jab", "cross", "hook", "jab"] and K.globes == ["punch"] and K.thirds == 2,
		"phone, fourteen taps a tap every 3 frames (%d presses seen): %s; the row full, the rest a new one: globes %s, thirds %d" % [r2["presses"], r2["moves"], K.globes, K.thirds])
	T.mode = mode0


# =====================================================================================================================
# HIS TALENTS AND UNIQUES WITH IT ON

func _taps(k: int) -> void:
	for i in k:
		await _press("tap")


func _talents() -> void:
	var A = pack[0]
	# --- THE CARDS ---
	var cards_ok := true
	var cards: Array = []
	for id in B4.TEXT:
		var t: Dictionary = Talents.of("brawler", id)
		cards_ok = cards_ok and not t.is_empty() and t["text"] == B4.TEXT[id]
		cards.append("%s \"%s\"" % [id, t.get("text", "")])
	_line(cards_ok, "his cards with it on: %s" % "; ".join(cards))
	# --- QUICK HANDS: a tap a whole globe, a punch every tap ---
	h.talents = ["vstiffjab", "vquickhands"]
	_reset(1.6)
	await _run(0.3)
	await _press("tap")
	var one: Array = [moves.duplicate(), K.globes.duplicate()]
	await _taps(2)
	await _run(4.0, func(): return _played())
	_line(one == [["jab"], ["punch"]] and moves == ["jab", "cross", "hook"] and K.globes == ["punch", "punch", "punch"],
		"Quick Hands: one tap, a whole globe and the jab (%s); three taps %s, globes %s" % [one, moves, K.globes])
	# (KICKS BY GLOBE: with Quick Hands, tap, hold, tap: the jab, the second globe's push kick, the spinning elbow after it)
	_reset(1.6)
	await _run(0.3)
	await _press("tap")
	await _press("hold")
	await _press("tap")
	await _run(6.0, func(): return _played())
	_line(moves == ["jab", "push", "elbow"] and K.globes == ["punch", "kick", "punch"],
		"Quick Hands, tap, hold, tap: %s (the elbow straight after the kick), globes %s" % [moves, K.globes])
	# --- HEAVY HANDS: as it was, no faster, his criticals harder ---
	h.talents = []
	var fast: float = K._pace("jab")
	h.talents = ["vstiffjab", "vheavyhands"]
	var slow: float = K._pace("jab")
	var crit1: float = K.more_crit(0)
	_line(slow <= 1.0 and is_equal_approx(crit1, maxf(0.0, fast - 1.0) * 100.0 * B2.HEAVY),
		"Heavy Hands as it was: his jab at %.2f (without it %.2f), his criticals %.0f%% harder" % [slow, fast, crit1])
	# --- FLURRY: the full punch globe throws three quick punches ---
	h.talents = ["vstiffjab", "vflurry"]
	_reset(1.6)
	await _run(0.3)
	await _taps(2)
	var none_yet: Array = moves.duplicate()
	await _press("tap")
	var o := {"flurry": true}
	await _run(4.0, func():
		if not K.mv.is_empty():
			o["flurry"] = bool(o["flurry"]) and K.mv.get("flurry", false)
		return _played())
	_line(B3.on and none_yet.is_empty() and moves == ["jab", "cross", "hook"] and bool(o["flurry"]) and K.globes == ["punch"],
		"Flurry: two taps nothing (%s); the third fills the globe and it throws three quick punches %s (all Flurry's: %s), one globe %s" % [none_yet, moves, o["flurry"], K.globes])
	# (KICKS BY GLOBE: Flurry straight after a kick, its three quick punches for the one slow elbow)
	_reset(1.6)
	await _run(0.3)
	await _press("hold")
	await _taps(3)
	await _run(6.0, func(): return _played())
	_line(moves == ["roundkick", "jab", "cross", "hook"] and K.globes == ["kick", "punch"],
		"Flurry after a kick: hold, three taps, %s (its three quick punches, not the elbow), globes %s" % [moves, K.globes])
	# --- KNOCKDOWN: the hook, his third globe's punch, knocks down ---
	h.talents = ["vstiffjab", "vknockdown"]
	_reset(1.6)
	await _run(0.3)
	var downs := {}
	A.stagger_cd = 0.0
	await _taps(9)
	await _run(5.0, func():
		if not K.mv.is_empty() and (A.stun_t > 0.5 or A.stagger_cd > 0.0) and not downs.has("first"):
			downs[K.mv["id"]] = true
			downs["first"] = true
		return _played())
	downs.erase("first")
	_line(moves == ["jab", "cross", "hook"] and downs.has("hook") and not downs.has("jab") and not downs.has("cross"),
		"Knockdown: %s, knocked down by %s" % [moves, downs.keys()])
	# (KICKS BY GLOBE: the spinning elbow on the hook's place, the third globe, knocks down as the hook would)
	_reset(1.6)
	await _run(0.3)
	var downs2 := {}
	A.stagger_cd = 0.0
	A.stun_t = 0.0
	await _taps(3)
	await _press("hold")
	await _taps(3)
	await _run(6.0, func():
		if not K.mv.is_empty() and (A.stun_t > 0.5 or A.stagger_cd > 0.0) and not downs2.has("first"):
			downs2[K.mv["id"]] = true
			downs2["first"] = true
		return _played())
	_line(moves == ["jab", "push", "elbow"] and downs2.has("elbow") and not downs2.has("jab"),
		"Knockdown, three taps, hold, three taps: %s, the elbow on the third globe knocks down (%s)" % [moves, downs2.has("elbow")])
	# (KICKS BY GLOBE: Switch Kick, a hold's kick straight after a punch with half its wind-up, whatever its globe's kick)
	h.talents = ["vswitchkick"]
	_reset(1.6)
	await _run(0.3)
	await _taps(3)
	await _press("hold")
	var f_at := {}
	await _run(6.0, func():
		if not K.mv.is_empty() and K.mv["id"] == "push" and not f_at.has("f"):
			f_at["f"] = float(K.mv["f"])
		return _played())
	_line(moves == ["jab", "push"] and float(f_at.get("f", 0.0)) >= 5.0,
		"Switch Kick: three taps, hold, %s; the push kick begun %.0f frames in" % [moves, float(f_at.get("f", 0.0))])
	# --- THE FULL SET: every globe full, a swipe spends them all ---
	h.talents = ["vstiffjab", "vknockdown", "vfullset"]
	_reset(4.5)
	await _run(0.3)
	await _taps(3)
	await _press("hold")
	await _taps(3)
	await _run(6.0, func(): return _played())
	var full: Array = K.globes.duplicate()
	_put(A, home + way * 4.5)
	h.world = home
	h._place()
	await _run(0.2)
	await _press("swipe", A.world)
	var fs := [K.mv.get("id", "-"), int(K.mv.get("set", 0)), K.globes.duplicate()]
	await _run(3.0, func(): return _played())
	_line(full == ["punch", "kick", "punch"] and fs[0] == "uppercut" and fs[1] == 3 and (fs[2] as Array).is_empty(),
		"The Full Set: globes %s, a swipe spends them all (%d) in the last's flying blow, the %s; left %s" % [full, fs[1], fs[0], fs[2]])
	# --- MOMENTUM: a flying blow that lands lights a new globe of its kind ---
	h.talents = ["vlightfeet", "vmomentum"]
	_reset(4.5)
	await _run(0.3)
	await _taps(3)
	await _press("hold")
	await _run(4.0, func(): return _played())
	_put(A, home + way * 4.5)
	h.world = home
	h._place()
	await _run(0.2)
	var m0: float = A.life
	await _press("swipe", A.world)
	var spent: Array = K.globes.duplicate()
	await _run(3.0, func(): return _played())
	var back: Array = K.globes.duplicate()
	_line(B3.on and spent == ["punch"] and back == ["punch", "kick"] and A.life < m0,
		"Momentum: punch and kick globes, the swipe spends the kick (%s), the leaping spinning kick lands (%.0f to %.0f) and lights a kick globe again (%s)" % [spent, m0, A.life, back])
	# --- FIRE STARTER: landing from a plain hop lights a punch globe; the next three taps the second globe's punch ---
	h.talents = ["vlightfeet", "vfirestarter"]
	_reset(4.5)
	await _run(0.3)
	await _press("swipe", home - way * 2.0)
	await _run(3.0, func(): return _played())
	var lit: Array = K.globes.duplicate()
	moves = []
	await _taps(3)
	await _run(3.0, func(): return _played())
	_line(B3.on and lit == ["punch"] and moves == ["cross"] and K.globes == ["punch", "punch"],
		"Fire Starter: landed from a hop, a punch globe lit (%s); three taps then the second globe's punch, the %s (globes %s)" % [lit, moves, K.globes])
	# --- THE LAST ROUND: three lit, a swipe costs no jump (and spends the last) ---
	var L = M.loot
	var it: Dictionary = L.unique_piece("lastround")
	L.gear["mainhand"] = it
	L.derive()
	h.talents = []
	_reset(4.5)
	await _run(0.3)
	await _taps(6)
	await _press("hold")
	await _run(6.0, func(): return _played())
	_put(A, home + way * 4.5)
	h.world = home
	h._place()
	K.charges[2] = 0
	K.cd[2] = 5.0
	await _run(0.2)
	await _press("swipe", A.world)
	var free: Array = [K.mv.get("id", "-"), int(K.charges[2]), K.globes.duplicate()]
	await _run(3.0, func(): return _played())
	K.charges[2] = 0
	K.cd[2] = 5.0
	await _press("swipe", A.world)
	var denied: bool = K.mv.is_empty() and K.globes == ["punch", "punch"]
	var card: Array = M._inv.does_of(it)
	_line(free[0] == "spinkickClose" and free[1] == 0 and free[2] == ["punch", "punch"] and denied and card == [B4.CARDS["lastround"]],
		"The Last Round: three lit and no jump, the swipe flies free with the last (%s, globes left %s); two lit, no jump, it does not (%s); its card \"%s\"" % [free[0], free[2], denied, " ".join(card)])
	# --- THE FOURTH GLOBE: four globes, the fourth punch the spinning elbow; full, the next tap begins again ---
	it = L.unique_piece("fourthglobe")
	L.gear["mainhand"] = it
	L.derive()
	_reset(1.6)
	await _run(0.3)
	var most: int = K.most()
	await _taps(12)
	await _run(8.0, func(): return _played())
	var four: Array = [moves.duplicate(), K.globes.duplicate()]
	await _snap("fourth_globe_full")
	await _press("tap")
	await _run(0.1)
	card = M._inv.does_of(it)
	_line(most == 4 and four[0] == ["jab", "cross", "hook", "elbow"] and four[1] == ["punch", "punch", "punch", "punch"] and K.globes.is_empty() and K.thirds == 1 and card == [B4.CARDS["fourthglobe"]],
		"The Fourth Globe: %d globes; twelve taps %s, globes %s; a tap more begins again (globes %s, thirds %d); its card \"%s\"" % [most, four[0], four[1], K.globes, K.thirds, " ".join(card)])
	# (KICKS BY GLOBE: four holds, the fourth globe's kick the jumping knee)
	_reset(1.6)
	await _run(0.3)
	for k in 4:
		await _press("hold")
		await _run(4.0, func(): return _played())
	_line(moves == ["roundkick", "push", "spinkick", "knee"] and K.globes == ["kick", "kick", "kick", "kick"] and int(K.charges[2]) == 1,
		"The Fourth Globe, four holds: %s, globes %s, his jump not spent" % [moves, K.globes])
	L.gear["mainhand"] = null
	L.derive()
	h.talents = []


# =====================================================================================================================
# THE FILMS FOR HIM

func _words() -> void:
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var vs: Vector2 = M.get_viewport().get_visible_rect().size
	_say = Label.new()
	_say.add_theme_font_size_override("font_size", 18)
	_say.add_theme_color_override("font_color", Color("#7af8f0"))
	_say.add_theme_color_override("font_outline_color", Color("#0e0c24"))
	_say.add_theme_constant_override("outline_size", 5)
	_say.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_say.position = Vector2(vs.x / 2.0 - 210.0, vs.y / 2.0 - 10.0)
	_say.size = Vector2(300, 40)
	layer.add_child(_say)
	_cap = Label.new()
	_cap.add_theme_font_size_override("font_size", 12)
	_cap.add_theme_color_override("font_color", Color("#f2f2fc"))
	_cap.add_theme_color_override("font_outline_color", Color("#0e0c24"))
	_cap.add_theme_constant_override("outline_size", 4)
	_cap.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	_cap.position = Vector2(vs.x / 2.0 - 316.0, vs.y / 2.0 - 140.0)
	_cap.size = Vector2(632, 30)
	layer.add_child(_cap)


var _grab_n := 0
func _grab() -> void:
	var img: Image = M.get_viewport().get_texture().get_image()
	_grab_n += 1
	img.save_jpg("%s/frames/%05d.jpg" % [dir, _grab_n], 0.92)


func _film(which: String) -> void:
	# (the globes close up, as the game paints them, each state a row of three: <dir>/globes_<state>.png at the game's own size)
	if which == "globes":
		var E := {"kind": "empty"}
		var states := {
			"empty": [[E, E, E], false],
			"third1": [[{"kind": "punch", "level": 1.0 / 3.0, "thirds": true}, E, E], false],
			"third2": [[{"kind": "punch", "level": 2.0 / 3.0, "thirds": true}, E, E], false],
			"punch": [[{"kind": "punch", "level": 1.0}, E, E], false],
			"kick": [[{"kind": "punch", "level": 1.0}, {"kind": "kick", "level": 1.0}, E], false],
			"full": [[{"kind": "punch", "level": 1.0}, {"kind": "punch", "level": 1.0}, {"kind": "kick", "level": 1.0}], true],
		}
		for k in states:
			var img: Image = (K.look._paint_globes(states[k][0], states[k][1], 0) as Image).duplicate()
			img.save_png("%s/globes_%s.png" % [dir, k])
		return
	# (no HOW TO PLAY over the film, no NEW TALENT (no point waiting: his level shown 4, his numbers as at 50); the camera as the game
	# has it, the film cut close round him after)
	M.loot.taught = true
	M.loot.level = 4
	_words()
	var A = pack[0]
	_reset(1.6, 3.0)
	# (the floor's name gone from the screen first; where the film begins, in frames drawn, to cut it there)
	await _run(4.5)
	print("GLOBECOMBO FILM START %d" % Engine.get_frames_drawn())
	# (`--frames=1`: every picture of the film as the phone's screen shows it, at its full size, <dir>/frames/00001.jpg ..., for ffmpeg at 30 a second)
	if str(M._arg("frames")) == "1":
		DirAccess.make_dir_recursive_absolute(dir + "/frames")
		RenderingServer.frame_post_draw.connect(_grab)
	await _run(0.6)
	if which == "kicks" or which == "jumps":
		await _film_kicks(which == "jumps")
	elif which == "kick":
		_cap.text = "TAP, TAP, HOLD: the hold kicks"
		await _press("tap")
		await _run(0.6)
		await _press("tap")
		await _run(0.6)
		await _press("hold")
		await _run(1.6, func(): return false)
		_cap.text = "TAP x3: the second globe, the cross"
		for k in 3:
			await _press("tap")
			await _run(0.55)
		await _run(1.0, func(): return _played())
		await _run(0.3)
		_cap.text = "HOLD: the third globe, a kick"
		await _press("hold")
		await _run(1.6, func(): return _played())
		await _run(0.6)
		_put(A, h.world + way * 4.0)
		await _run(0.3)
		_cap.text = "SWIPE: spends the LAST globe (a kick: the leaping spinning kick)"
		await _press("swipe", A.world)
		await _run(2.2, func(): return _played())
		await _run(0.8)
		K.charges[2] = 1
		K.cd[2] = 0.0
		_put(A, home + way * 0.5)
		await _run(0.3)
		_cap.text = "SWIPE again: the next one back (a punch: the jumping uppercut)"
		await _press("swipe", A.world)
		await _run(2.2, func(): return _played())
		await _run(1.2)
	else:
		_cap.text = "9 TAPS: every 3 fill a globe, then he punches"
		await _run(0.6)
		var names := ["the jab", "the cross", "the hook"]
		for k in 9:
			if k % 3 == 0:
				_cap.text = "TAPS %d to %d: globe %d, %s" % [k + 1, k + 3, k / 3 + 1, names[k / 3]]
			await _press("tap")
			await _run(0.55 if k % 3 < 2 else 0.1)
			if k % 3 == 2:
				await _run(1.2, func(): return _played())
				await _run(0.35)
		_cap.text = "all three full: kept a few seconds for a jump"
		await _run(1.8)
		_cap.text = "the next TAP starts a new combo"
		await _press("tap")
		await _run(1.4)
	if RenderingServer.frame_post_draw.is_connected(_grab):
		RenderingServer.frame_post_draw.disconnect(_grab)
