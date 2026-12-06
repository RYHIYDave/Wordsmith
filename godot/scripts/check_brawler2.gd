## THE BRAWLER REMADE, PLAYED (heroes/brawler2.gd, switched on for the check alone): `--only=brawler2 --shots=<dir>`. On floor 2
## with three skeletons held before him: three taps, a jab, a cross and a hook, and the third lights a punch globe; a hold, the round
## kick, and a kick globe; the globes kept past the combo's gap, gone after KEEP; a swipe with a punch globe the flying hammerfist,
## flying at the one where it points, knocking down all round where he lands; one with a kick globe the flying knee; one with none
## the hop as before; Quick Hands, every punch a globe; Heavy Hands, no faster, his criticals harder; the fork, only one side; The
## Full Set, every globe spent in one blow three times as hard; Launcher on the hammerfist, thrown up; Thunder Knee on the knee. And
## pictures of each flying move, as it flies and as it lands.
extends RefCounted

const Talents := preload("res://scripts/talents.gd")
const B2 := preload("res://scripts/heroes/brawler2.gd")
const Iso := preload("res://scripts/iso.gd")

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


func _line(ok: bool, s: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("BRAWLER2 %02d %s: %s" % [n, "OK" if ok else "WRONG", s])


func _snap(name: String) -> void:
	shot += 1
	await M._snap("%s/b%02d_%s.png" % [dir, shot, name])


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


func _run(secs: float, until := Callable()) -> bool:
	var t := 0.0
	while t < secs:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.life = h.max_life
		h.mana = h.max_mana
		_keep()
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


## All set as it was: him home, the three set out (A `a` tiles before him, B and C far off), his combo empty, his jump ready.
func _reset(a: float) -> void:
	h.world = home
	h._place()
	h._turn(way)
	K._clear_own()
	K.charges[2] = 1
	K.cd[2] = 0.0
	_put(pack[0], home + way * a)
	_put(pack[1], home + way * 12.0 + Vector2(way.y, -way.x) * 1.0)
	_put(pack[2], home + way * 12.0 - Vector2(way.y, -way.x) * 1.0)
	for m in pack:
		m.max_life = 100000.0
		m.life = 100000.0


func _press(what: String, at := Vector2.INF) -> void:
	if what == "tap":
		h.auto_attack = true
	elif what == "hold":
		h.auto_whirl = true
	elif what == "swipe":
		h.auto_lunge = at
	await M.get_tree().process_frame
	await M.get_tree().process_frame


func _played() -> bool:
	return K.mv.is_empty() and K.queue.is_empty()


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	B2.on = true
	M.set_class("brawler", true)
	M.loot.level = 30
	M.go_to("floor2", "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	M.loot.level = 30
	M.loot.derive()
	K = h.kit
	h.walked = 5.0
	home = h.world
	way = _open_way(home)
	var near: Array = []
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.kind == "skeleton" and not m.elite and not m.boss:
			near.append(m)
	near.sort_custom(func(a, b) -> bool: return a.world.distance_to(home) < b.world.distance_to(home))
	pack = near.slice(0, 3)
	for o in M._monsters.list:
		if is_instance_valid(o) and not pack.has(o):
			o.queue_free()
	if pack.size() < 3:
		_line(false, "floor 2 has no three skeletons to set out")
		return
	var A = pack[0]
	h.talents = []
	# THREE TAPS: jab, cross, hook; the third lights a punch globe
	_reset(1.6)
	await _run(0.3)
	var a0: float = A.life
	await _press("tap")
	await _press("tap")
	await _press("tap")
	var seen: Array = []
	# (what the watching lambdas learn: a Dictionary, as a lambda keeps its own copy of a plain value)
	var o := {"lit_at": -1}
	await _run(4.0, func():
		if not K.mv.is_empty() and (seen.is_empty() or seen.back() != K.mv["id"]):
			seen.append(K.mv["id"])
		# (lit as the hook lands, in its middle, not as it begins: looked for each frame)
		if int(o["lit_at"]) < 0 and K.globes == ["punch"]:
			o["lit_at"] = seen.size()
		return _played() and seen.size() >= 3)
	var lit_at: int = o["lit_at"]
	_line(seen == ["jab", "cross", "hook"] and K.globes == ["punch"] and lit_at == 3 and A.life < a0,
		"three taps: %s, the globe lit with the %s (globes %s); the one before him struck (%.0f to %.0f)" % [seen, ["none", "jab", "cross", "hook"][maxi(0, lit_at)], K.globes, a0, A.life])
	# A HOLD: the round kick, a kick globe
	await _press("hold")
	await _run(2.0, func(): return _played())
	_line(K.globes == ["punch", "kick"], "a hold after: the round kick, a kick globe lit: %s" % [K.globes])
	# KEPT PAST THE GAP; GONE AFTER KEEP
	await _run(1.5)
	var kept: Array = K.globes.duplicate()
	await _run(B2.KEEP)
	_line(kept == ["punch", "kick"] and K.globes.is_empty(), "his globes kept 1.5 s after (%s), out after %.0f s (%s)" % [kept, B2.KEEP, K.globes])
	# A SWIPE WITH A PUNCH GLOBE: the flying hammerfist at one 4.5 tiles off
	_reset(4.5)
	K.globes = ["punch", "kick"]
	await _run(0.2)
	a0 = A.life
	var start: Vector2 = h.world
	await _press("swipe", A.world)
	var flying: bool = not K.mv.is_empty() and K.mv["id"] == "hammerfist"
	var a_at: Vector2 = A.world
	o = {"landed": h.world, "stunned": 0.0, "staggered": 0.0}
	await _run(3.0, func():
		o["stunned"] = maxf(float(o["stunned"]), A.stun_t)
		o["staggered"] = maxf(float(o["staggered"]), A.stagger_t)
		o["landed"] = h.world
		return _played())
	var landed: Vector2 = o["landed"]
	var stunned: float = o["stunned"]
	var staggered: float = o["staggered"]
	_line(flying and K.globes == ["kick"] and A.life < a0 and start.distance_to(landed) > 3.0 and stunned == 0.0 and staggered > 0.0 and A.world.distance_to(a_at) > 0.5,
		"a swipe with a punch globe: the flying hammerfist (%s), the punch globe spent (left %s); he flew %.1f tiles to the one 4.5 tiles off; struck it (%.0f to %.0f), drove it back %.1f tiles, staggered %.1f s, not knocked down (stunned %.1f s)" % [flying, K.globes, start.distance_to(landed), a0, A.life, A.world.distance_to(a_at), staggered, stunned])
	# ITS PICTURES: as it flies, as it lands
	_reset(4.5)
	K.globes = ["punch"]
	await _run(0.2)
	await _press("swipe", A.world)
	await _run(0.3)
	await _snap("hammerfist_flying")
	await _run(0.25)
	await _snap("hammerfist_lands")
	await _run(2.0, func(): return _played())
	# A SWIPE WITH A KICK GLOBE: the flying knee
	_reset(4.5)
	K.globes = ["kick"]
	await _run(0.2)
	a0 = A.life
	start = h.world
	await _press("swipe", A.world)
	var knee: bool = not K.mv.is_empty() and K.mv["id"] == "flyknee"
	o = {"landed": h.world}
	await _run(3.0, func():
		o["landed"] = h.world
		return _played())
	landed = o["landed"]
	_line(knee and K.globes.is_empty() and A.life < a0 and start.distance_to(landed) > 3.0,
		"a swipe with a kick globe: the flying knee (%s); he flew %.1f tiles; struck the one there (%.0f to %.0f)" % [knee, start.distance_to(landed), a0, A.life])
	_reset(4.5)
	K.globes = ["kick"]
	await _run(0.2)
	await _press("swipe", A.world)
	await _run(0.4)
	await _snap("flyknee_flying")
	await _run(0.25)
	await _snap("flyknee_lands")
	await _run(2.0, func(): return _played())
	# A SWIPE WITH NONE LIT: the hop as before
	_reset(1.6)
	await _run(0.2)
	await _press("swipe", h.world - way * 1.0)
	var hop: bool = not K.mv.is_empty() and K.mv["id"] == "dodge"
	await _run(2.0, func(): return _played())
	_line(hop and K.globes.is_empty(), "a swipe with no globe lit: the hop, as before (%s); no globe from it (%s)" % [hop, K.globes])
	# A SWIPE BREAKS OFF WHAT HE IS DOING
	_reset(1.6)
	K.globes = ["punch"]
	await _run(0.2)
	await _press("tap")
	await _press("tap")
	await _run(0.1)
	await _press("swipe", A.world + way * 1.0)
	var broke: bool = not K.mv.is_empty() and K.mv["id"] == "hammerfist" and K.queue.is_empty()
	await _run(3.0, func(): return _played())
	_line(broke, "a swipe in the middle of his punches: they are broken off, the hammerfist at once (%s)" % broke)
	# THE FORK: Quick Hands or Heavy Hands
	var p1: String = Talents.take_problem("brawler", 50, ["vstiffjab", "vquickhands"], "vheavyhands")
	var p2: String = Talents.take_problem("brawler", 50, ["vstiffjab"], "vheavyhands")
	var p0: String = Talents.take_problem("brawler", 50, [], "vquickhands")
	_line(p1 != "" and p2 == "" and p0 != "", "the fork off Stiff Jab: Heavy Hands with Quick Hands taken \"%s\"; with Stiff Jab alone \"%s\"; Quick Hands before Stiff Jab \"%s\"" % [p1, p2, p0])
	# QUICK HANDS: every punch a globe
	h.talents = ["vstiffjab", "vquickhands"]
	_reset(1.6)
	await _run(0.2)
	await _press("tap")
	await _press("tap")
	await _run(3.0, func(): return _played())
	_line(K.globes == ["punch", "punch"], "Quick Hands: two taps, two punch globes (%s)" % [K.globes])
	# HEAVY HANDS: no faster, his criticals harder
	h.talents = []
	var fast: float = K._pace("jab")
	var crit0: float = K.more_crit(0)
	var aps0 = h.loadout.r(0)["rate"]
	h.talents = ["vstiffjab", "vheavyhands"]
	var slow: float = K._pace("jab")
	var crit1: float = K.more_crit(0)
	_line(slow <= 1.0 and crit0 == 0.0 and (fast <= 1.0 or crit1 > 0.0) and is_equal_approx(crit1, maxf(0.0, fast - 1.0) * 100.0 * B2.HEAVY),
		"Heavy Hands: his jab played at %.2f (without it %.2f, its rate %.2f); his criticals %.0f%% harder (without it %.0f%%)" % [slow, fast, aps0, crit1, crit0])
	# THE FULL SET: all three spent in one blow, three times as hard
	h.talents = ["vstiffjab", "vknockdown", "vfullset"]
	_reset(4.5)
	K.globes = ["punch", "kick", "punch"]
	await _run(0.2)
	await _press("swipe", A.world)
	var spent: bool = K.globes.is_empty() and not K.mv.is_empty() and int(K.mv.get("set", 0)) == 3
	await _run(3.0, func(): return _played())
	_line(spent, "The Full Set: all three globes lit, one swipe spends them all in the hammerfist (set %s)" % str(K.mv.get("set", "-") if not K.mv.is_empty() else 3))
	# LAUNCHER: the hammerfist throws up
	h.talents = ["vstiffjab", "vknockdown", "vlauncher"]
	_reset(4.5)
	K.globes = ["punch"]
	await _run(0.2)
	await _press("swipe", A.world)
	o = {"popped": false}
	await _run(3.0, func():
		if A.pop > 0.0:
			o["popped"] = true
		return _played() and o["popped"])
	var popped: bool = o["popped"]
	_line(popped, "Launcher: the hammerfist throws up the one it lands on (%s)" % popped)
	# THUNDER KNEE: the flying knee's lightning
	h.talents = ["vswitchkick", "vlonglegs", "vaftershock", "vthunderknee"]
	_reset(4.5)
	_put(pack[1], pack[0].world + Vector2(way.y, -way.x) * 1.6)
	K.globes = ["kick"]
	await _run(0.2)
	var b0: float = pack[1].life
	await _press("swipe", A.world)
	await _run(3.0, func(): return _played())
	_line(pack[1].life < b0, "Thunder Knee: the flying knee's lightning on to the one beside (%.0f to %.0f)" % [b0, pack[1].life])
	await _phone_taps()
	B2.on = false
	print("BRAWLER2: %d checks, %d wrong%s" % [n, bad.size(), "" if bad.is_empty() else " " + str(bad)])


## TAPS AS A PHONE MAKES THEM (his words, 6 Dec 2026: “Tapping doesnt fill up his combo globes and his punching doesn't really follow
## the three taps to fill up one globe and do a punch”): real touches on the screen, put down and lifted (touch.gd makes each a press
## of "attack" for one frame), on the right of it away from him and the HUD, the aim AUTO AIM; a tap every 0.12 s, 0.25 s and 0.5 s.
## Three taps: a jab, a cross and a hook, and one punch globe, lit with the hook; six: the string twice, two globes, each with its
## hook; two, a pause past the combo's gap, then three: the string begun again and the count with it, one globe, with the hook; none
## lost (as many punches as taps). Quick Hands: three taps, three globes; Flurry: two taps, the string twice, two globes.
var _finger := Vector2.ZERO


func _touch(down: bool) -> void:
	var e := InputEventScreenTouch.new()
	e.index = 0
	e.position = _finger
	e.pressed = down
	Input.parse_input_event(e)


## A screen point for the finger: on the right, on no button, no monster and not on him.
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


func _still() -> bool:
	var w = K.get("_waiting")
	return K.mv.is_empty() and K.queue.is_empty() and (w == null or (w as Array).is_empty())


## `n` taps, one every `every` seconds of the game's time (each kept down 2 frames, as a quick thumb), then played out. What he
## did: {moves: each move begun, lit: for each globe lit [the moves begun by then, the move it came with, whether its blow had
## landed], presses: the presses of "attack" the game saw, globes}. `pause_after`: that many taps, then a wait of `pause` once all
## is played out, then the rest.
func _tap_run(n: int, every: float, pause_after := -1, pause := 0.0) -> Dictionary:
	var out := {"moves": [], "lit": [], "presses": 0, "globes": []}
	var t := 0.0
	var next_at := 0.0
	var made := 0
	var up_in := -1
	var plays: int = K._plays
	var lit0: int = K.globes.size()
	var was := false
	var waited := 0.0
	var left := 12.0 + n * maxf(every, 1.0) + pause
	while left > 0.0:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		left -= dt
		h.life = h.max_life
		h.mana = h.max_mana
		_keep()
		var pressed: bool = Input.is_action_pressed("attack")
		if pressed and not was:
			out["presses"] = int(out["presses"]) + 1
		was = pressed
		if K._plays != plays and not K.mv.is_empty():
			plays = K._plays
			(out["moves"] as Array).append(K.mv["id"])
		while K.globes.size() > lit0:
			lit0 += 1
			var landed := false
			if not K.mv.is_empty():
				var S = K.R[K.mv["id"]]["strike"]
				landed = S != null and float(K.mv["f"]) >= float(S["at"])
			(out["lit"] as Array).append([(out["moves"] as Array).size(), K.mv.get("id", "-"), landed])
		lit0 = mini(lit0, K.globes.size())
		if up_in >= 0:
			up_in -= 1
			if up_in < 0:
				_touch(false)
		if pause_after >= 0 and made == pause_after:
			if _still():
				waited += dt
			if waited >= pause:
				pause_after = -1
				next_at = t
		elif made < n and t >= next_at and up_in < 0:
			_touch(true)
			up_in = 1
			made += 1
			next_at += every
		if made >= n and up_in < 0 and _still():
			break
	out["globes"] = K.globes.duplicate()
	return out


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
	var one := ["jab", "cross", "hook"]
	for every in [0.12, 0.25, 0.5]:
		# THREE TAPS
		_reset(1.6)
		await _run(0.3)
		var r: Dictionary = await _tap_run(3, every)
		var lit: Array = r["lit"]
		_line(r["moves"] == one and r["globes"] == ["punch"] and lit.size() == 1 and lit[0][1] == "hook" and r["presses"] == 3,
			"phone, a tap every %.2f s, three taps (%d presses seen): %s; globes %s, lit with %s" % [every, r["presses"], r["moves"], r["globes"], lit])
		# SIX TAPS
		_reset(1.6)
		await _run(0.3)
		r = await _tap_run(6, every)
		lit = r["lit"]
		_line(r["moves"] == one + one and r["globes"] == ["punch", "punch"] and lit.size() == 2 and lit[0][1] == "hook" and lit[1][1] == "hook" and r["presses"] == 6,
			"phone, a tap every %.2f s, six taps (%d presses seen): %s; globes %s, lit with %s" % [every, r["presses"], r["moves"], r["globes"], lit])
	# NINE TAPS: his own words, 6 Dec 2026: “A globe takes three taps to fill with a green dot for a punch.  So a three punch combo
	# that fills all the globes would be a total of 9 taps”
	_reset(1.6)
	await _run(0.3)
	var r9: Dictionary = await _tap_run(9, 0.25)
	_line(r9["moves"] == one + one + one and r9["globes"] == ["punch", "punch", "punch"] and (r9["lit"] as Array).size() == 3 and r9["presses"] == 9,
		"phone, nine taps a tap every 0.25 s (%d presses seen): %s; globes %s (all three), lit with %s" % [r9["presses"], r9["moves"], r9["globes"], r9["lit"]])
	# TWO, A PAUSE, THREE: the string and the count begun again
	_reset(1.6)
	await _run(0.3)
	var r2: Dictionary = await _tap_run(5, 0.25, 2, 1.0)
	var lit2: Array = r2["lit"]
	_line(r2["moves"] == ["jab", "cross"] + one and r2["globes"] == ["punch"] and lit2.size() == 1 and lit2[0][1] == "hook" and int(lit2[0][0]) == 5,
		"phone, two taps, a pause of 1 s, three more: %s; globes %s, lit with %s" % [r2["moves"], r2["globes"], lit2])
	# QUICK HANDS: every punch a globe
	h.talents = ["vstiffjab", "vquickhands"]
	_reset(1.6)
	await _run(0.3)
	var r3: Dictionary = await _tap_run(3, 0.25)
	_line(r3["moves"] == one and r3["globes"] == ["punch", "punch", "punch"] and (r3["lit"] as Array).size() == 3,
		"phone, Quick Hands, three taps: %s; globes %s, lit with %s" % [r3["moves"], r3["globes"], r3["lit"]])
	# FLURRY: a tap the whole string
	var B3 := preload("res://scripts/heroes/brawler3.gd")
	if B3.on:
		h.talents = ["vstiffjab", "vflurry"]
		_reset(1.6)
		await _run(0.3)
		var r4: Dictionary = await _tap_run(2, 0.12)
		_line(r4["moves"] == one + one and r4["globes"] == ["punch", "punch"] and (r4["lit"] as Array).size() == 2,
			"phone, Flurry, two quick taps: %s; globes %s, lit with %s" % [r4["moves"], r4["globes"], r4["lit"]])
	# R, OR A TAP ON HIM: the globes lit KEPT (his pick, 6 Dec 2026: “Keep the globes (Recommended)”); the punch being thrown and
	# those waiting let go; and a tap on him with only globes lit no cancel (touch.gd _self_touch), a punch
	h.talents = []
	_reset(1.6)
	await _run(0.3)
	K.globes = ["punch", "kick"]
	await _press("tap")
	await _press("tap")
	var playing: bool = not K.mv.is_empty()
	h.auto_change = true
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	_line(playing and K.mv.is_empty() and K.queue.is_empty() and K.globes == ["punch", "kick"],
		"R (a tap on him) with a punch being thrown: it is cut short, none waiting (%d), the globes lit kept: %s" % [K.queue.size(), K.globes])
	await _run(1.0)
	var cam = M.get_viewport().get_camera_2d()
	var tl: Vector2 = cam.get_screen_center_position() - M.get_viewport().get_visible_rect().size / 2.0 if cam != null else Vector2.ZERO
	var me: Vector2 = Iso.to_screen(h.world.x, h.world.y) / 2.0 - tl / 2.0 + Vector2(0.0, -20.0)
	var idle_self: bool = T._self_touch(h, me)
	K.queue.append({"id": "jab", "globe": -1})
	var busy_self: bool = T._self_touch(h, me)
	K.queue = []
	_line(K.mv.is_empty() and not idle_self and busy_self and K.globes == ["punch", "kick"],
		"a tap on him with only his globes lit: no cancel (%s), a punch; with punches to come: a cancel (%s)" % [idle_self, busy_self])
	h.talents = []
	T.mode = mode0
