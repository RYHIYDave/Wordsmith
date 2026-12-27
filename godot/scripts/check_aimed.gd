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
		if couched_at < 0 and h.big != null and h.big.held():
			couched_at = t
			couch_world = h.world
			aim_before = h.aim_hold.dir
		if M._arg("aimdbg") != "":
			print("dbg t=%d st=%s steps=%s held=%s src=%s dir=%s face=%s world=%s cd=%.2f" % [t, h.big.st if h.big != null else "-", h.big.steps if h.big != null else -1, h.aim_hold.held, h.aim_hold.src, str(h.aim_hold.dir), str(h.face), str(h.world - start), h._lunge_cd])
		if t < 1300 and h.big != null and h.big.held():
			aim_before = h.aim_hold.dir
		if t >= 3250 and aim_after == Vector2.ZERO and h.big != null:
			aim_after = h.aim_hold.dir
			steps_at_lift = h.big.steps
	var right: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0))
	var up: Vector2 = Iso.screen_dir_to_world(Vector2(0, -1))
	_aimed_line(couched_at > 0 and couched_at < 700 and couch_world.distance_to(start) < 0.05 and h.big.held() and h.world.distance_to(start) < 0.05, "a swipe kept down couches him where he stands, at once (%d ms in), he walks not a step while it is held" % couched_at)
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
			print("dbg2 st=%s t=%.2f world=%s inv=%.2f cd=%.2f act=%s" % [h.big.st, h.big.t, str(h.world - start), h._invuln, h._lunge_cd, h._act])
	await _run(0.5)
	var went: float = h.big.last_from.distance_to(h.big.last_to)
	var open: float = h.big.end_of(h.big.last_from, up, 7.0).distance_to(h.big.last_from)
	_aimed_line(h.big.last_step == 3 and went > 2.5 and absf(went - open) < 0.2 and (h.big.last_to - h.big.last_from).normalized().dot(up) > 0.95, "lifted: he drove along his aim, 7 tiles or to the first wall (%.2f; open %.2f)" % [went, open])
	_aimed_line(safe_seen, "nothing touches him as he drives")
	_aimed_line(h._lunge_cd > 12.0 and h._lunge_cd < 15.0 and h._lunge_full == 15.0, "its wait 15 s from when he let go (%.2f left a moment after)" % h._lunge_cd)

	# --- ITS WAIT: a hold in it is nothing ---
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.3)
	_aimed_line(not h.big.active(), "a hold while it waits does nothing")
	h.aim_hold.clear()

	# --- SPACE: held, the same; a short hold a stab ---
	await _ready_warrior()
	var m0: float = h.mana
	await _space_hold(1.85)
	await _run(0.5)
	var sd: Vector2 = (h.big.last_to - h.big.last_from).normalized()
	var sw: float = h.big.last_from.distance_to(h.big.last_to)
	_aimed_line(h.big.last_step == 2 and absf(sw - h.big.end_of(h.big.last_from, sd, 5.0).distance_to(h.big.last_from)) < 0.2 and sw > 1.0, "Space held 1.85 s (1.65 couched): two steps, 5 tiles or to the first wall (%d, %.2f)" % [h.big.last_step, sw])
	_aimed_line(absf((m0 - h.mana) - h.mana_of(2)) < 0.6, "its mana, his swipe move's (%.1f spent, %.1f)" % [m0 - h.mana, h.mana_of(2)])
	await _ready_warrior()
	await _space_hold(0.33)
	await _run(0.4)
	var kd: Vector2 = (h.big.last_to - h.big.last_from).normalized()
	var kw: float = h.big.last_from.distance_to(h.big.last_to)
	_aimed_line(h.big.last_step == 0 and absf(kw - h.big.end_of(h.big.last_from, kd, 2.0).distance_to(h.big.last_from)) < 0.2, "a short hold: a stab, 2 tiles or to the first wall (%.2f)" % kw)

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
	_aimed_line(h.big.held() and h.world.distance_to(held_at) < 0.01, "couched, braced: a knock moves him not at all")
	var shown_own: bool = h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.big.group_art().sheets[0]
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
		if h.big.st == "go" and h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.big.group_art().sheets[0]:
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

	# --- THE MAGE'S BEAM ---
	await _mage()

	# --- THE RANGER'S POWER DRAW ---
	await _ranger()

	# --- A CLASS WITH NONE YET: the Warlock's Smoke Step, as before ---
	T.on = false
	# (every hero has one now: his file held back, as for a hero whose move is not written yet)
	Aimed._scripts["warlock"] = null
	M.set_class("warlock", true)
	h.first_levels = true
	_level(10)
	_open_ground()
	await _run(0.4)
	_clear_waits()
	h.mana = h.max_mana
	var used0: int = h.uses[2]
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.6)
	var none_new: bool = h.big == null
	_aimed_line(h.uses[2] > used0 and none_new, "a hero with no big move of his own (the Warlock, his held back): his swipe move, as before (used %d)" % (h.uses[2] - used0))
	T.on = true
	Aimed._scripts.erase("warlock")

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
	_aimed_line(dived and h.world.distance_to(ostart) > minf(2.0, h.roll._end_of(ostart, h.face, 6.0).distance_to(ostart) - 0.3) and (h.big == null or not h.big.active()), "the switch off: Space held is his old Lunge's dive, as before (dived %s, %.1f tiles, room for %.1f)" % [dived, h.world.distance_to(ostart), h.roll._end_of(ostart, h.face, 6.0).distance_to(ostart)])
	print("AIMED DONE %d of %d OK%s" % [n - bad.size(), n, "" if bad.is_empty() else ", wrong: %s" % str(bad)])


## THE RANGER'S POWER DRAW: begun at once where he stands; his Snipe's look of a draw filling; walking on slowly, facing his mark, in
## his stalk's own pictures; three steps; loosed at full, an arrow through every enemy on its line, knocking each back; its wait;
## a short draw strikes one, the second step three.
func _ranger() -> void:
	T.on = false
	M.set_class("ranger", true)
	M._kit_look()
	h.first_levels = true
	_level(10)
	_open_ground()
	await _run(0.4)
	_clear_waits()
	h.mana = h.max_mana
	h.unhurt = true
	var foes: Array = []
	for c in M._monsters.list:
		if foes.size() >= 4:
			break
		if is_instance_valid(c) and not c.dead and not c.boss and not c.elite:
			foes.append(c)
	var line := func() -> void:
		for k in foes.size():
			var m = foes[k]
			m.world = h.world + Vector2(3.0 + 1.2 * k, 0.05)
			m.seen = true
			m.state = "chase"
			m.speed = 0.0
			m.max_life = 100000.0
			m.life = 100000.0
	line.call()
	var start: Vector2 = h.world
	var mana0: float = h.mana
	h.aim_hold.start(Vector2(1, 0), "test")
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	_aimed_line(h.big != null and h.big.active() and h.world.distance_to(start) < 0.05, "the Ranger's Longshot: begun at once where he stands, no Trap's roll")
	while h.big.active() and h.big.t < 0.6:
		await M.get_tree().process_frame
	var pic: Array = h.big.picture(h._side)
	_aimed_line(pic.size() > 2 and int(pic[0]) in [41, 42] and h.kit.snipe_draw().is_empty(), "drawing, his Snipe's own pictures (%s), and nothing on the floor but the one line" % [pic.slice(0, 2)])
	# (walking across his aim while he draws: the screen's way that walks the floor's (0, 1))
	var w0: Vector2 = h.world
	h.auto_dir = Vector2(-1, 1).normalized()
	await _run(0.5)
	var stalk: bool = h.big.group_art() != null and h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.big.group_art().sheets[0]
	var way_now: int = h.big._way
	h.auto_dir = Vector2.ZERO
	var walked: float = h.world.distance_to(w0)
	var want: float = h.walk_pace() * 0.5 * 0.4
	_aimed_line(walked > want * 0.75 and walked < want * 1.3 and absf(h.face.angle_to(Vector2(1, 0))) < 0.3, "he walks while he draws, at 40%%, facing his mark (%.2f tiles in 0.5 s, about %.2f)" % [walked, want])
	_aimed_line(stalk and (way_now == 1 or way_now == 3), "walking, he stalks with the draw held: his legs going, his steps across his aim (way %d)" % way_now)
	# (back in line, held to full)
	line.call()
	h.aim_hold.aim(Vector2(1, 0))
	while h.big.active() and h.big.t < 2.5:
		await M.get_tree().process_frame
	_aimed_line(h.big.steps == 3, "held 2.4 s: all three steps (%d)" % h.big.steps)
	var at0: Array = []
	for m in foes:
		at0.append(m.world)
	h.aim_hold.let_go()
	await M.get_tree().process_frame
	await M.get_tree().process_frame
	var shot: Dictionary = h.big.last_shots[0] if not h.big.last_shots.is_empty() else {}
	_aimed_line(h.big.last_step == 3 and float(shot.get("snipe", 0.0)) >= 0.99 and bool(shot.get("knock", false)), "let go at full: one heavy arrow of light, that knocks back")
	await _run(0.9)
	var hurt := 0
	var thrown := 0
	for k in foes.size():
		if foes[k].life < 100000.0:
			hurt += 1
		if foes[k].world.distance_to(at0[k]) > 0.2:
			thrown += 1
	_aimed_line(hurt == foes.size() and thrown == foes.size(), "at full, through every enemy on its line (%d of %d struck, %d thrown back)" % [hurt, foes.size(), thrown])
	_aimed_line(h.kit.cd[2] > 12.0 and h.kit.cd[2] <= 15.0, "its wait 15 s from when he loosed (%.1f left a second after)" % h.kit.cd[2])
	_aimed_line(absf((mana0 - h.mana) - h.mana_of(2)) < 0.5 or h.mana_of(2) <= 0.0, "its mana, his swipe move's (%.1f spent, %.1f)" % [mana0 - h.mana, h.mana_of(2)])
	# (a short draw: one struck; the second step: three)
	for pair in [[0.3, 1, 0], [1.7, 3, 2]]:
		_clear_waits()
		h.mana = h.max_mana
		line.call()
		h.aim_hold.start(Vector2(1, 0), "test")
		await M.get_tree().process_frame
		while h.big.active() and h.big.t < float(pair[0]):
			await M.get_tree().process_frame
		h.aim_hold.let_go()
		await _run(1.0)
		var n := 0
		for m in foes:
			if m.life < 100000.0:
				n += 1
		_aimed_line(n == int(pair[1]) and h.big.last_step == int(pair[2]), "let go at step %d: it strikes %d (%d)" % [int(pair[2]), int(pair[1]), n])
	for m in foes:
		m.world = Vector2(-50, -50)
		m.state = "sleep"
	T.on = true


func _ready_mage(talents: Array) -> void:
	M.set_class("mage", true)
	# (her look, laid in the place as it is when she comes into one: her beams are drawn by it)
	M._kit_look()
	h.first_levels = true
	_level(10)
	_open_ground()
	_take(talents)
	await _run(0.4)
	_clear_waits()
	h.mana = h.max_mana
	# (the Beam's kind comes of a word before it alone: big/mage.gd element)
	h.loadout.front[2] = ["fire" if h.talents.has("kindling") else ("lightning" if h.talents.has("charged") else "frost"), null]
	h.loadout.refresh()


func _still_foe(at: Vector2):
	var m = _foe_at(at)
	if m != null:
		m.max_life = 100000.0
		m.life = 100000.0
		m.speed = 0.0
	return m


## THE MAGE'S BEAM: begun at once where she stands; reaching out 3 tiles, then 8; heavy to turn; her walk slowed; bites eight a second;
## frost freezing one held in it; fire leaving the floor burning; lightning arcing on; over at 3 s; its wait and its mana.
func _mage() -> void:
	# (the touches' layer off meanwhile: it would set her walking way each frame, and the check sets it)
	T.on = false
	await _ready_mage(["bittercold", "deepfreeze", "spear"])
	var m = _still_foe(h.world + Vector2(3.0, 0.1))
	var start: Vector2 = h.world
	h.aim_hold.start(Vector2(1, 0), "test")
	await M.get_tree().process_frame
	var r0: float = h.big.reach()
	_aimed_line(h.big.active() and h.world.distance_to(start) < 0.05 and r0 < 6.5, "the Mage's Beam: begun at once where she stands, no Warp, reaching out short at first (%.1f tiles)" % r0)
	var frozen := false
	var told_reach := false
	var b0: int = h.big.bites
	var t0: float = h.big.t
	# (held on it, by the game's own clock, till 1.3 s into it)
	while h.big.active() and h.big.t < 1.3:
		await M.get_tree().process_frame
		if m != null and m.frozen_t > 0.0:
			frozen = true
		if h.big.t >= 0.6 and not told_reach:
			told_reach = true
			_aimed_line(h.big.reach() > 7.9 and h.big.last_hits >= 1 and h.big.el == "frost", "out to 8 tiles by 0.4 s, the one before her struck, its element its word's (%s)" % h.big.el)
	_aimed_line(frozen, "FROST: held in it a second, it froze")
	var per: float = float(h.big.bites - b0) / maxf(0.1, h.big.t - t0)
	_aimed_line(per > 6.5 and per < 9.5, "eight bites a second (%.1f)" % per)
	# (standing, her beam held as her tree's Beam has it, painted again in the beam's wind: her group aimed-mage's list 2)
	var pic: Array = h.big.picture(h._side)
	var windy: bool = pic.size() > 2 and pic[0] == 2 and h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.big.group_art().sheets[0]
	_aimed_line(windy, "standing, she holds it in the beam's wind: her coat, robe, hat and braids thrown back (aimed-mage's held, %s)" % [pic.slice(0, 2)])
	# (heavy to turn: aimed straight back, a quarter second later she has turned no more than about 45 degrees)
	var f0: Vector2 = h.face
	h.aim_hold.aim(Vector2(-1, 0))
	await _run(0.25)
	var turned: float = rad_to_deg(absf(f0.angle_to(h.face)))
	_aimed_line(turned > 20.0 and turned < 75.0, "heavy to turn: aimed straight back, a quarter second on she has come round %.0f degrees" % turned)
	# (her walk slowed while it pours)
	var w0: Vector2 = h.world
	h.auto_dir = Vector2(0, 1)
	await _run(0.5)
	# (going, she is shown in her run with it, its own pictures: mage_beam.gd picture)
	var run_shown: bool = h.big.group_art() != null and h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == h.big.group_art().sheets[0]
	h.auto_dir = Vector2.ZERO
	var walked: float = h.world.distance_to(w0)
	var want: float = h.walk_pace() * 0.5 * 0.7
	var still_aimed: bool = absf(h.face.angle_to(Vector2(0, 1))) > 0.6
	_aimed_line(walked > want * 0.75 and walked < want * 1.3 and still_aimed, "she walks while it pours, at 70%%, facing her aim (%.2f tiles in 0.5 s, about %.2f)" % [walked, want])
	_aimed_line(run_shown, "going, she runs in it: her run with the beam's own pictures, her legs going, not her held pose slid along")
	# (over by itself at 3 s)
	await _run(1.6)
	_aimed_line(not h.big.active() and h.kit.charges[2] == 0 and h.kit.cd[2] > 12.0, "over by itself at 3 s, its wait 15 s from then (%.1f)" % h.kit.cd[2])
	_aimed_line(absf(h.big.paid - 18.0) < 1.0, "its mana: a second's 6 as it began, 6 a second after (%.1f paid over 3 s)" % h.big.paid)
	h.aim_hold.clear()
	if m != null:
		m.world = Vector2(-50, -50)
		m.state = "sleep"
	# (FIRE: the floor it crosses left burning)
	await _ready_mage(["kindling", "searing", "ball"])
	var g0: int = h.wakes.list.size()
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.8)
	h.aim_hold.let_go()
	await _run(0.2)
	var burns := 0
	for g in h.wakes.list:
		if str(g.get("kind", "")) == "burn":
			burns += 1
	_aimed_line(h.big.el == "fire" and burns > 0 and h.wakes.list.size() > g0, "FIRE: the floor it crosses left burning (%d patches)" % burns)
	_aimed_line(not h.big.active(), "let go: it stops")
	# (LIGHTNING: each bite arcs on to one enemy nearby)
	await _ready_mage(["charged", "forking", "nova"])
	var a = _still_foe(h.world + Vector2(3.0, 0.1))
	var o = null
	for c in M._monsters.list:
		if is_instance_valid(c) and not c.dead and c != a and not c.boss and not c.elite:
			o = c
			break
	if o != null:
		o.world = h.world + Vector2(3.0, 1.8)
		o.max_life = 100000.0
		o.life = 100000.0
		o.speed = 0.0
		o.seen = true
		o.state = "chase"
	h.aim_hold.start(Vector2(1, 0), "test")
	await _run(0.6)
	h.aim_hold.let_go()
	await _run(0.3)
	_aimed_line(h.big.el == "lightning" and o != null and o.life < 100000.0, "LIGHTNING: its bites arc on to one beside the line (it lost %.0f)" % (100000.0 - o.life if o != null else 0.0))
	for c in [a, o]:
		if c != null:
			c.world = Vector2(-50, -50)
			c.state = "sleep"
	T.on = true


## THE RANGER'S FILM (--only=aimedfilm --filmclass=ranger): his Power Draw twice, a row of four skeletons off to his right on the
## screen: drawn to full while he stalks down the screen onto their line and stops, then loosed through them all; drawn to its second step while he
## backs away, then loosed through three. Every frame in <dir>/draw/.
func film_ranger() -> void:
	DirAccess.make_dir_recursive_absolute(dir + "/draw")
	_film_n = 0
	M.set_class("ranger", true)
	M._kit_look()
	h.first_levels = true
	_level(10)
	_open_ground()
	await _run(0.4)
	_clear_waits()
	h.unhurt = true
	var picks: Array = []
	for c in M._monsters.list:
		if picks.size() >= 4:
			break
		if is_instance_valid(c) and not c.dead and not c.boss and not c.elite and c.kind == "skeleton":
			picks.append(c)
	var V: Vector2 = T.view_size()
	var p0 := Vector2(V.x * 0.72, V.y * 0.6)
	var s0 := Vector2(V.x * 0.16, V.y * 0.68)
	var right: Vector2 = Iso.screen_dir_to_world(Vector2(1, 0))
	for pass_n in 2:
		_clear_waits()
		h.mana = h.max_mana
		for i in picks.size():
			var m = picks[i]
			# (the first time, where his line will be once he has stalked down the screen: 0.87 s at 40% of his run)
			m.world = h.world + right * (4.5 + 1.1 * i) + Iso.screen_dir_to_world(Vector2(0, 1)).normalized() * (h.walk_pace() * 0.4 * 26.0 / 30.0 if pass_n == 0 else 0.0)
			m.seen = true
			m.state = "chase"
			m.max_life = 3000.0
			m.life = 3000.0
			m.speed = 0.0
		await _run(0.3)
		var frames: int = 130 if pass_n == 0 else 100
		var let_at: int = 92 if pass_n == 0 else 58
		var w_on: int = 18 if pass_n == 0 else 14
		var w_off: int = 44 if pass_n == 0 else 54
		var sway: Vector2 = Vector2(0, 1) if pass_n == 0 else Vector2(-1, 0)
		for f in frames:
			if f == 4:
				_ev(true, 0, p0)
			elif f > 4 and f <= 8:
				_drag(0, p0 + Vector2(40.0 * float(f - 4) / 4.0, 0))
			if f == let_at:
				_ev(false, 0, p0 + Vector2(40, 0))
			if f == w_on - 2:
				_ev(true, 1, s0)
			elif f == w_on:
				_drag(1, s0 + sway * 40.0)
			elif f == w_off:
				_ev(false, 1, s0 + sway * 40.0)
			T.fake_now += 33
			await _grab("draw")
		for m in picks:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	print("AIMED FILM DONE %d frames" % _film_n)


## THE MAGE'S FILM (--only=aimedfilm --filmclass=mage): her Beam three times, her fire, her lightning, her frost, each swept across a
## row of skeletons off to her right by the thumb, the left thumb walking her meanwhile (back away, up, down); every frame in
## <dir>/beam/.
func film_mage() -> void:
	DirAccess.make_dir_recursive_absolute(dir + "/beam")
	_film_n = 0
	for el in ["fire", "lightning", "frost"]:
		var tal: Array = {"fire": ["kindling", "searing", "ball"], "lightning": ["charged", "forking", "nova"], "frost": ["bittercold", "deepfreeze", "spear"]}[el]
		await _ready_mage(tal)
		h.unhurt = true
		for m in M._monsters.list:
			if is_instance_valid(m):
				m.world = Vector2(-50, -50)
				m.state = "sleep"
		# (a row of four, four tiles off to her right on the screen, from a little up it to a little down it: she is seen side-on, her
		# legs plain to see as she goes)
		var base := -0.63
		var row: Array = []
		var picks: Array = []
		for c in M._monsters.list:
			if picks.size() >= 4:
				break
			if is_instance_valid(c) and not c.dead and not c.boss and not c.elite and c.kind == "skeleton":
				picks.append(c)
		for i in picks.size():
			var w: Vector2 = Iso.screen_dir_to_world(Vector2(cos(base + 0.42 * i), sin(base + 0.42 * i)))
			var m = picks[i]
			m.world = h.world + w * 4.0
			m.seen = true
			m.state = "chase"
			m.max_life = 3000.0
			m.life = 3000.0
			m.speed = 0.0
			row.append(m)
		await _run(0.3)
		var V: Vector2 = T.view_size()
		var p0 := Vector2(V.x * 0.72, V.y * 0.6)
		var a0 := Vector2(cos(base), sin(base))
		var a1 := Vector2(cos(base + 0.42 * 3), sin(base + 0.42 * 3))
		var cur := Vector2.ZERO
		# (the left thumb walks her as it pours, a different way each time, the beam kept on the row: back away from it to the left,
		# then up the screen, then down it)
		var s0 := Vector2(V.x * 0.16, V.y * 0.68)
		var sway: Vector2 = {"fire": Vector2(-1, 0), "lightning": Vector2(0, -1), "frost": Vector2(0, 1)}[el]
		var w_on: int = 22 if el == "fire" else 30
		var w_off: int = 62 if el == "fire" else 56
		for f in 105:
			if f == w_on - 2:
				_ev(true, 1, s0)
			elif f == w_on:
				_drag(1, s0 + sway * 40.0)
			elif f == w_off:
				_ev(false, 1, s0 + sway * 40.0)
			if f == 4:
				_ev(true, 0, p0)
			var want := cur
			if f >= 4 and f <= 8:
				want = a0 * 40.0 * (float(f - 4) / 4.0)
			elif f >= 30 and f <= 70:
				# (the thumb slid round from the first to the last, slowly: the beam sweeps the row)
				var k := float(f - 30) / 40.0
				var dirv := a0.lerp(a1, k).normalized()
				want = a0 * 40.0 + dirv * 30.0
			if f >= 4 and f < 82 and want != cur:
				cur = want
				_drag(0, p0 + cur)
			if f == 82:
				_ev(false, 0, p0 + cur)
			T.fake_now += 33
			if M._arg("aimdbg") != "" and h.big.active():
				var ra = h.big.group_art()
				print("dbgrun f%d walked %.2f still %.2f running %s shown_run %s side %d" % [f, h.big.walked, h.big._still, h.big.walking(), ra != null and h._sprite.texture is AtlasTexture and (h._sprite.texture as AtlasTexture).atlas == ra.sheets[0], h._side])
			await _grab("beam")
		for m in row:
			m.world = Vector2(-50, -50)
			m.state = "sleep"
	print("AIMED FILM DONE %d frames" % _film_n)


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
	if M._arg("filmclass") == "mage":
		await film_mage()
		return
	if M._arg("filmclass") == "ranger":
		await film_ranger()
		return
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
