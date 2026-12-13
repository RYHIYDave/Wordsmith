## THE NEW SWIPE+HOLD MOVES, CHECKED (aimed.gd; the Warrior's Lunge, heroes/warrior_lunge.gd; `--only=aimed --shots=<dir>`): the
## switches set by the check itself (swipe+hold on; the new moves on, and off at the end). A line a step (AIMED nn OK or WRONG):
##   THE THUMB AIMS IT: a swipe kept down couches him at once, the way swiped; the thumb slid from where it rested turns his aim that
##     way, and him with it where he stands; lifted, he drives along it. Held long enough, all three steps; let go, 7 tiles.
##   SPACE AND A: held, the same; let go, it lets go; a short hold a short stab, 2 tiles.
##   THE DRIVE: every enemy on his line run through once; at full charge thrown aside and Staggered; untouchable on the way.
##   BRACED: nothing knocks him back while he is couched.
##   ITS WAIT AND ITS COST: 15 s from when he lets go, his swipe move's mana; a hold in its wait is nothing.
##   ITS PICTURES: the couch's and the drive's own (assets/heroes/aimed-warrior).
##   THE SWITCH OFF: a swipe+hold is his swipe move as before (the old Lunge's dive); A CLASS WITH NONE YET (the Mage): her Warp, as
##     before, with the switch on.
## --only=aimedfilm: its film (frames in <dir>/lunge/, made into a film by tools), as on his phone.
extends "res://scripts/check_swipehold.gd"

const Aimed := preload("res://scripts/aimed.gd")


func _aimed_line(ok: bool, what: String) -> void:
	n += 1
	if not ok:
		bad.append(n)
	print("AIMED %02d %s: %s" % [n, "OK" if ok else "WRONG", what])


func _ready_warrior() -> void:
	M.set_class("warrior", true)
	h.first_levels = true
	_level(10)
	_open_ground()
	await _run(0.4)
	_clear_waits()
	h.mana = h.max_mana


## A held press of Space, `secs` long (as the keys hold it), the mouse pointed `aim` from him.
func _space_hold(secs: float) -> void:
	Input.action_press("lunge")
	await _run(secs)
	Input.action_release("lunge")
	await M.get_tree().process_frame
	await M.get_tree().process_frame


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	T.fake_now = 100000
	Input.use_accumulated_input = false
	_switch(true)
	Aimed.ON = true
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	T.on = true
	T.set_mode("tap")
	await _ready_warrior()
	h.unhurt = true

	# --- THE THUMB AIMS IT ---
	var start: Vector2 = h.world
	var couched_at := -1
	var aim_before := Vector2.ZERO
	var aim_after := Vector2.ZERO
	var steps_at_lift := -1
	var V: Vector2 = T.view_size()
	var p0 := Vector2(V.x * 0.72, V.y * 0.55)
	_ev(true, 0, p0)
	var t := 0
	var cur := Vector2.ZERO
	var couch_world := Vector2.INF
	# (a swipe to the right, quick; then still; then slid up the screen; then held. The touches' clock is the game's own here, so
	# that a second held is a second of his couch on this machine however slow its frames)
	while t < 3400:
		await M.get_tree().process_frame
		var ms: int = maxi(1, int(round(M.get_process_delta_time() * 1000.0)))
		# (the swipe itself in steps of 10 ms, as a finger's are)
		if t < 130:
			ms = 10
		T.fake_now += ms
		t += ms
		var want := Vector2.ZERO
		if t <= 120:
			want = Vector2(40, 0) * (float(t) / 120.0)
		elif t <= 1300:
			want = Vector2(40, 0)
		elif t <= 1400:
			want = Vector2(40, 0).lerp(Vector2(40, -30), float(t - 1300) / 100.0)
		else:
			want = Vector2(40, -30)
		if want != cur:
			cur = want
			_drag(0, p0 + cur)
		if couched_at < 0 and h.lunge2 != null and h.lunge2.couched():
			couched_at = t
			couch_world = h.world
			aim_before = h.aim_hold.dir
		if M._arg("aimdbg") != "":
			print("dbg t=%d st=%s steps=%s held=%s src=%s dir=%s face=%s world=%s cd=%.2f" % [t, h.lunge2.st if h.lunge2 != null else "-", h.lunge2.steps if h.lunge2 != null else -1, h.aim_hold.held, h.aim_hold.src, str(h.aim_hold.dir), str(h.face), str(h.world - start), h._lunge_cd])
		if t < 1300 and h.lunge2 != null and h.lunge2.couched():
			aim_before = h.aim_hold.dir
		if t >= 3250 and aim_after == Vector2.ZERO and h.lunge2 != null:
			aim_after = h.aim_hold.dir
			steps_at_lift = h.lunge2.steps
	var right: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0))
	var up: Vector2 = Iso.screen_dir_to_world(Vector2(0, -1))
	_aimed_line(couched_at > 0 and couched_at < 700 and couch_world.distance_to(start) < 0.05 and h.lunge2.couched() and h.world.distance_to(start) < 0.05, "a swipe kept down couches him where he stands, at once (%d ms in), he walks not a step while it is held" % couched_at)
	_aimed_line(aim_before.dot(right) > 0.95, "aimed the way swiped (%s, the screen's right %s)" % [str(aim_before), str(right)])
	_aimed_line(aim_after.dot(up) > 0.95 and h.face.dot(up) > 0.9, "the thumb slid up the screen: his aim turned up it, and he with it where he stands (%s)" % str(aim_after))
	_aimed_line(steps_at_lift == 3, "held 2.9 s: all three steps (%d)" % steps_at_lift)
	_ev(false, 0, p0 + cur)
	await _frame(10)
	await _frame(10)
	var safe_seen: bool = h._invuln > 0.0
	if M._arg("aimdbg") != "":
		for i in 20:
			await M.get_tree().process_frame
			print("dbg2 st=%s t=%.2f world=%s inv=%.2f cd=%.2f act=%s" % [h.lunge2.st, h.lunge2.t, str(h.world - start), h._invuln, h._lunge_cd, h._act])
	await _run(0.5)
	var went: float = h.lunge2.last_from.distance_to(h.lunge2.last_to)
	var open: float = h.lunge2.end_of(h.lunge2.last_from, up, 7.0).distance_to(h.lunge2.last_from)
	_aimed_line(h.lunge2.last_step == 3 and went > 2.5 and absf(went - open) < 0.2 and (h.lunge2.last_to - h.lunge2.last_from).normalized().dot(up) > 0.95, "lifted: he drove along his aim, 7 tiles or to the first wall (%.2f; open %.2f)" % [went, open])
	_aimed_line(safe_seen, "nothing touches him as he drives")
	_aimed_line(h._lunge_cd > 12.0 and h._lunge_cd < 15.0 and h._lunge_full == 15.0, "its wait 15 s from when he let go (%.2f left a moment after)" % h._lunge_cd)

	# --- ITS WAIT: a hold in it is nothing ---
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.3)
	_aimed_line(not h.lunge2.active(), "a hold while it waits does nothing")
	h.aim_hold.clear()

	# --- SPACE: held, the same; a short hold a stab ---
	await _ready_warrior()
	var m0: float = h.mana
	await _space_hold(1.85)
	await _run(0.5)
	var sd: Vector2 = (h.lunge2.last_to - h.lunge2.last_from).normalized()
	var sw: float = h.lunge2.last_from.distance_to(h.lunge2.last_to)
	_aimed_line(h.lunge2.last_step == 2 and absf(sw - h.lunge2.end_of(h.lunge2.last_from, sd, 5.0).distance_to(h.lunge2.last_from)) < 0.2 and sw > 1.0, "Space held 1.85 s (1.65 couched): two steps, 5 tiles or to the first wall (%d, %.2f)" % [h.lunge2.last_step, sw])
	_aimed_line(absf((m0 - h.mana) - h.mana_of(2)) < 0.6, "its mana, his swipe move's (%.1f spent, %.1f)" % [m0 - h.mana, h.mana_of(2)])
	await _ready_warrior()
	await _space_hold(0.33)
	await _run(0.4)
	var kd: Vector2 = (h.lunge2.last_to - h.lunge2.last_from).normalized()
	var kw: float = h.lunge2.last_from.distance_to(h.lunge2.last_to)
	_aimed_line(h.lunge2.last_step == 0 and absf(kw - h.lunge2.end_of(h.lunge2.last_from, kd, 2.0).distance_to(h.lunge2.last_from)) < 0.2, "a short hold: a stab, 2 tiles or to the first wall (%.2f)" % kw)

	# --- THE DRIVE: through all on his line; at full charge thrown aside and Staggered; BRACED ---
	await _ready_warrior()
	var foes: Array = []
	for k in [2.0, 4.0, 6.0]:
		var m = null
		for c in M._monsters.list:
			if is_instance_valid(c) and not c.dead and not c.boss and not c.elite and not foes.has(c):
				m = c
				break
		if m == null:
			break
		m.world = h.world + Vector2(k, 0.15)
		m.seen = true
		m.state = "chase"
		m.max_life = 100000.0
		m.life = 100000.0
		foes.append(m)
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(1.3)
	var held_at: Vector2 = h.world
	h.knock(Vector2(-1, 0), 2.0)
	await _run(0.2)
	_aimed_line(h.lunge2.couched() and h.world.distance_to(held_at) < 0.01, "couched, braced: a knock moves him not at all")
	var shown_own: bool = h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.lunge2.art.sheets[0]
	_aimed_line(shown_own, "couched, he is shown in the couch's own pictures")
	await _run(1.1)
	for m in foes:
		m.state = "chase"
	if M._arg("aimdbg") != "":
		for m in foes:
			print("dbg3 foe at %s life %.0f state %s" % [str(m.world - h.world), m.life, m.state])
	h.aim_hold.let_go()
	var hurt := 0
	var staggered := 0
	var drive_shown := false
	for i in 40:
		await M.get_tree().process_frame
		if h.lunge2.st == "drive" and h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.lunge2.art.sheets[0]:
			drive_shown = true
		for m in foes:
			if m.stagger_t > 0.0 and not m.has_meta("st"):
				m.set_meta("st", true)
				staggered += 1
	for m in foes:
		if m.life < 100000.0:
			hurt += 1
	_aimed_line(foes.size() == 3 and hurt == 3, "every enemy on his line run through (%d of %d)" % [hurt, foes.size()])
	_aimed_line(staggered == 3, "at full charge each Staggered (%d)" % staggered)
	_aimed_line(drive_shown, "driving, he is shown in the drive's own pictures")
	for m in foes:
		m.world = Vector2(-50, -50)
		m.state = "sleep"

	# --- A CLASS WITH NONE YET: the Mage's Warp, as before ---
	M.set_class("mage", true)
	h.first_levels = true
	_level(10)
	_open_ground()
	await _run(0.4)
	_clear_waits()
	var mstart: Vector2 = h.world
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.5)
	_aimed_line(h.world.distance_to(mstart) > 2.0 and (h.lunge2 == null or not h.lunge2.active()), "the Mage (no new move yet): her Warp, as before (%.1f tiles)" % h.world.distance_to(mstart))

	# --- THE SWITCH OFF: the old Lunge's dive ---
	Aimed.ON = false
	await _ready_warrior()
	var ostart: Vector2 = h.world
	var dived := false
	Input.action_press("lunge")
	for i in 40:
		await M.get_tree().process_frame
		if h._act == "lunge":
			dived = true
	Input.action_release("lunge")
	await _run(0.5)
	_aimed_line(dived and h.world.distance_to(ostart) > 2.0 and (h.lunge2 == null or not h.lunge2.active()), "the switch off: Space held is his old Lunge's dive, as before")
	print("AIMED DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


## ITS FILM, as on his phone: the Warrior on open ground, a pack of skeletons up the screen; a swipe to the right kept down, the thumb
## slid to aim up at them, held to the third step, lifted; then a short hold, a stab. Every frame saved in <dir>/lunge/.
func film(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	T = M._touch
	T.fake_now = 100000
	Input.use_accumulated_input = false
	_switch(true)
	Aimed.ON = true
	M.go_to("floor1", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	for m in M._monsters.list:
		if is_instance_valid(m):
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	T.on = true
	T.set_mode("tap")
	await _ready_warrior()
	h.unhurt = true
	var up: Vector2 = Iso.screen_dir_to_world(Vector2(0.35, -1).normalized())
	var pack := _pack_near(h.world + up * 4.2, 3, 0.9)
	# (they stand where they are put, so that the couch is seen clear and the drive goes through them)
	for m in pack:
		m.max_life = 400.0
		m.life = 400.0
		m.speed = 0.0
	DirAccess.make_dir_recursive_absolute(dir + "/lunge")
	_film_n = 0
	var V: Vector2 = T.view_size()
	var p0 := Vector2(V.x * 0.72, V.y * 0.6)
	var cur := Vector2.ZERO
	for f in 165:
		var tm := f * 1000 / 30
		if f == 10:
			_ev(true, 0, p0)
		var want := cur
		if f >= 10 and f <= 14:
			want = Vector2(40, 8) * (float(f - 10) / 4.0)
		elif f >= 30 and f <= 36:
			want = Vector2(40, 8).lerp(Vector2(52, -28), float(f - 30) / 6.0)
		if f >= 10 and f < 106 and want != cur:
			cur = want
			_drag(0, p0 + cur)
		if f == 106:
			_ev(false, 0, p0 + cur)
		T.fake_now += 33
		await _grab("lunge")
		if tm < 0:
			break
	print("AIMED FILM DONE %d frames" % _film_n)
