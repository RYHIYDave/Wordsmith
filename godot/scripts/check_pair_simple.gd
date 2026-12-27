## THE LOBSTER AND THE CRANE IN THE RUNNING GAME (`--only=pairsimple --newfights=1 --placesanew=all --shots=<ABS dir> --phone=1266x585 --touch=1`): floor 13, their yard (act2/pair/duet.gd).
##   `--what=moves [--pose=snap,shot] [--every=0.1] [--stands=1]`  each scene begun with the hero before it, and pictured every so often: <scene>_<ms>.png; he stands still (`--swipe=1.1`: taken by the
##                 claw he swipes so long after; `--finger=1`: with a true swipe on the glass)
##   `--what=held`  he has you, seen from each of the eight sides, and you drop out: held_<n>_<side>.png, held_<n>_drops.png
##   `--what=stills [--washing=0]`  each of the eight moves as two pictures, its sign and its blow: still_<n>_<scene>_a.png, _b.png (`--washing=0`: the washing down, as after the first act)
##   `--what=halfway`  each move that strikes a place on the floor, once, at half its warning: half_<n>_<sign>.png
##   `--what=beside`  both animals, front, side and behind, beside the hero and the Stoker as he is painted: beside_<n>.png
##   `--what=signs [--tries=60]`  the hero set down at random round the edge of what trembles, the move played: is he struck where it trembled, and only there (`--pictures=0`: no pictures)
##   `--what=fight --hero=warrior|ranger [--from=near|far] [--hand=good|middling|never] [--fights=3] [--secs=200]`  whole fights, both sides' lives the game's own: how long, each move how often begun
##                 and how often it struck, the openings, the gaps, the sounds. PAIRSIMPLE lines.
##   `--what=anywhere [--tries=40] [--pose=shot,shot2]`  every scene begun with all three set down anywhere, the hero running about: does it end, and do both stand where one can stand (no pictures)
##   `--what=ends --pose=scraper|quill [--every=0.2] [--wild=14] [--down=1]`  that one dies (`--down=1`: as he lies on his side, or her beak sticks), the other looks and goes wild by itself for so long, and dies too: end_<ms>.png
##   `--what=entrance [--every=0.2] [--from=0 --till=11]`  they come in: a picture every so often: in_<ms>.png; nothing of it left behind it (`--pictures=0`: only that)
##   `--what=rise`  (WS_CARD=millrace WS_LEVEL=<n>: as the portal deals them) they come in, he fights, falls, stands up again where he lies (ad_revive.gd), walks off and back: their entrance once and no more
##   `--what=film --hero=... --from=...`  one fight from the entrance on, nothing on the glass (`--barefilm=1`), for tools/clean_film.sh
extends RefCounted

const Iso := preload("res://scripts/iso.gd")
const Save := preload("res://scripts/save.gd")
const Talents := preload("res://scripts/talents.gd")
const Pair := preload("res://scripts/pair_anew.gd")
const Bare := preload("res://scripts/bare_film.gd")
const Room := preload("res://scripts/room_signs.gd")

var M
var h
var sa
var ql
var D
var dir := ""
var home := Vector2.ZERO


func _a(k: String, or_ := "") -> String:
	return M._arg(k) if M._arg(k) != "" else or_


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(_a("seed", "7")))
	match _a("what", "moves"):
		"moves":
			await _enter()
			await _moves()
		"held":
			await _enter()
			await _held()
		"stills":
			await _enter()
			await _stills()
		"halfway":
			await _enter()
			await _halfway()
		"beside":
			await _enter()
			await _beside()
		"rise":
			await _rise()
		"ends":
			await _enter()
			await _ends()
		"anywhere":
			await _enter()
			await _anywhere()
		"signs":
			await _enter()
			await _signs()
		"fight":
			await _fights()
		"entrance":
			await _entrance()
		"film":
			await _film()
	print("PAIRSIMPLE done")


# --- the yard, the two of them, and nothing else -------------------------------------------------------------------------------------------------------------------

func _floor13() -> void:
	var cls := _a("hero", "warrior")
	M.set_class(cls, true)
	Save.restore_run(M, M.trial_run(cls, 13))
	M.loot.derive()
	M.go_to("floor13", "down")
	await M._wait(1.5)
	h = M.hero
	sa = null
	ql = null
	for m in M._monsters.list:
		if is_instance_valid(m) and m.kind == "scraper":
			sa = m
		if is_instance_valid(m) and m.kind == "quill":
			ql = m
	if sa == null or ql == null:
		print("PAIRSIMPLE WRONG: no pair")
		return
	D = sa.h2.duet
	if M._touch != null:
		M._touch.set_process(false)
	for r in M.map.rooms:
		if r["kind"] == "boss":
			home = M._free_near(Vector2(float(r["x"]) + float(r["w"]) / 2.0, float(r["y"]) + float(r["h"]) / 2.0))


## (no entrance: that is `--what=entrance` and `--what=film`)
func _no_entrance() -> void:
	load("res://scripts/boss_cines/scraper_anew.gd").PAIR_ANEW_INTRO = false


func _enter() -> void:
	_no_entrance()
	await _floor13()
	h.unhurt = true
	_taught()
	for m in M._monsters.list.duplicate():
		if m != sa and m != ql:
			M._monsters.list.erase(m)
			m.queue_free()
	for m in [sa, ql]:
		m.waits = false
		m.state = "chase"
	sa.world = home + Vector2(-2.0, -1.0)
	ql.world = home + Vector2(0.5, -3.4)
	h.world = home + Vector2(1.4, 1.0)
	h._place()
	D.quiet = 99.0
	if _a("hud") != "1":
		_bare()
	await _secs(2.5)


func _bare() -> void:
	for c in M.get_children():
		if c is CanvasLayer:
			c.visible = false
	M._hud.visible = false


func _taught() -> void:
	M.loot.taught = true
	M.loot.meld_taught = true
	M.loot.points = 0
	M.loot.words = {}
	h.walked = 9999.0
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


func _secs(s: float) -> void:
	# (nothing is drawn while it only waits; needs --fixed-fps)
	RenderingServer.render_loop_enabled = false
	var t := 0.0
	while t < s:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	RenderingServer.render_loop_enabled = true
	for i in 3:
		await M.get_tree().process_frame


func _snap(name: String) -> void:
	await RenderingServer.frame_post_draw
	var im: Image = M.get_viewport().get_texture().get_image()
	im.save_png("%s/%s.png" % [dir, name])


func _go(way: Vector2) -> void:
	h.auto_dir = way.limit_length(1.0)


## [scene, where he is, where she is, where the hero is (from the middle of the yard)]
const STAGES := {
	"snap": [Vector2(-3.4, -0.6), Vector2(1.0, -4.6), Vector2(2.0, 0.2)],
	"smash": [Vector2(-1.8, -0.4), Vector2(2.4, -4.4), Vector2(1.6, 0.2)],
	"shot": [Vector2(2.2, 2.4), Vector2(3.8, -3.6), Vector2(0.6, -1.0)],
	"stabs": [Vector2(-4.4, 1.6), Vector2(-1.0, -3.6), Vector2(0.6, 0.4)],
	"dive": [Vector2(-4.4, 0.4), Vector2(1.4, -3.6), Vector2(1.4, 1.2)],
	"wind": [Vector2(3.0, 3.0), Vector2(-2.6, -3.0), Vector2(0.4, 0.2)],
	"drop": [Vector2(-2.4, -1.2), Vector2(1.0, -3.6), Vector2(2.0, 1.6)],
	"shot2": [Vector2(2.2, 2.4), Vector2(3.8, -3.6), Vector2(0.6, -1.0)],
	"smash3": [Vector2(-1.8, -0.4), Vector2(2.4, -4.4), Vector2(1.6, 0.2)],
	"dive3": [Vector2(-4.4, 0.4), Vector2(1.4, -3.6), Vector2(1.4, 1.2)],
}


func _stage(k: String, same_yard := false) -> void:
	D._over(99.0)
	D._let_him_go()
	D._flits.clear()
	D._waves = []
	if not same_yard:
		D.done()
		D.yard = null
	for m in [sa, ql]:
		m.h2.gone = false
		m.h2.high = 0.0
		m.life = m.max_life
	h.auto_dir = Vector2.ZERO
	sa.world = home + STAGES[k][0]
	ql.world = home + STAGES[k][1]
	h.world = home + STAGES[k][2]
	h.life = h.max_life
	h._place()
	for m in [sa, ql]:
		m.face = (h.world - m.world).normalized()
		D._spots.erase(m.kind)
	D._him_goes = Vector2.ZERO
	await _secs(1.2)


func _moves() -> void:
	var which: Array = Array(_a("pose", "snap,smash,shot,stabs,dive,wind,drop").split(","))
	var every := float(_a("every", "0.1"))
	for k in which:
		await _stage(k)
		D._begin(k)
		var t := 0.0
		var due := 0.0
		var n := 0
		var swiped := false
		while t < 14.0 and D.at != "":
			if D.at == "claw" and _a("swipe") != "" and not swiped and not D._him.is_empty() and float(D._him["t"]) > float(_a("swipe")):
				swiped = true
				if _a("finger") == "1":
					_flick(Vector2(1.0, 0.55))
				else:
					h.auto_roll = h.world + Vector2(1.6, -1.2)
			if t >= due and t >= float(_a("from_t", "0")) and t < float(_a("till_t", "99")):
				due += every
				await _snap("%s_%05d" % [k, roundi(t * 1000.0)])
				n += 1
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.unhurt = true
		print("PAIRSIMPLE move %s: %.2f s, %d pictures; told %s" % [k, t, n, D.told.slice(-4)])
		D.told = []


## He has you, from each of the eight sides he may be seen from: held_<n>_<side>.png, all three as they stand in the game.
func _held() -> void:
	D.quiet = 99.0
	for i in 8:
		var way := Vector2.from_angle(i * PI / 4.0)
		await _stage("wind", i > 0)
		D.quiet = 99.0
		sa.world = home + Vector2(0.4, 0.4) - way * 1.2
		ql.world = sa.world + way * 6.2
		h.world = sa.world + way * 2.6
		h._place()
		sa.face = way
		ql.face = -way
		D.at = "claw"
		D._u = way
		D._him = {"what": "held", "t": 0.0}
		D._ph("lift")
		var t := 0.0
		while t < 0.95:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			h.unhurt = true
		await _snap("held_%d_%s" % [i, ["front", "toward", "frontL", "sideL", "backL", "away", "back", "side"][i]])
		# (and as he drops out of it, a tenth of a second after his swipe)
		h.auto_roll = h.world + Vector2(1.6, -1.2)
		while str(D._him.get("what", "")) == "held":
			await M.get_tree().process_frame
		await _secs(0.1)
		await _snap("held_%d_drops" % i)
		h.auto_roll = Vector2.INF
		D._let_him_go()
		D._over(99.0)
	print("PAIRSIMPLE held from eight sides")


# --- from anywhere ---------------------------------------------------------------------------------------------------------------------------------------------------

func _spot(far_: float) -> Vector2:
	for i in 200:
		var p: Vector2 = D.mid + Vector2.from_angle(randf() * TAU) * far_ * sqrt(randf())
		if sa.mgr.clear(p.x, p.y, 0.45):
			return p
	return D.mid


func _anywhere() -> void:
	RenderingServer.render_loop_enabled = false
	var wrong := 0
	for k in Array(_a("pose", "snap,smash,shot,stabs,dive,wind,drop,shot2,smash3,dive3").split(",")):
		var longest := 0.0
		var bad := 0
		for n in int(_a("tries", "40")):
			await _stage("snap")
			sa.world = _spot(6.8)
			ql.world = _spot(6.8)
			h.world = _spot(9.6)
			h._place()
			D._spots = {}
			await _secs(0.2)
			RenderingServer.render_loop_enabled = false
			D._begin(k)
			var t := 0.0
			var way := Vector2.RIGHT
			while t < 20.0 and D.at != "":
				if int(t * 1.4) != int((t - M.get_process_delta_time()) * 1.4):
					way = Vector2.from_angle(randf() * TAU)
				h.auto_dir = way if randf() < 0.97 else Vector2.ZERO
				# (held in the claw, every second time he swipes, sooner or later)
				if D.at == "claw" and not D._him.is_empty() and n % 2 == 0 and float(D._him["t"]) > 0.2 + 0.1 * (n % 14):
					h.auto_roll = h.world + Vector2.from_angle(randf() * TAU) * 1.5
				h.unhurt = true
				h.life = h.max_life
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			longest = maxf(longest, t)
			var why := ""
			if t >= 20.0:
				why = "it did not end: at '%s' '%s'" % [D.at, D.ph]
			for m in [sa, ql]:
				if not m.h2.gone and m.h2.high < 1.0 and not D._flits.has(m.kind) and not m.mgr.clear(m.world.x, m.world.y, 0.42):
					why += "; the %s stands where nobody can, %s from the middle" % [m.kind, (m.world - D.mid).snapped(Vector2(0.1, 0.1))]
				if m.world.distance_to(D.mid) > 10.5:
					why += "; the %s is %.1f from the middle" % [m.kind, m.world.distance_to(D.mid)]
			if why != "":
				bad += 1
				wrong += 1
				print("PAIRSIMPLE ANYWHERE WRONG %s: %s" % [k, why])
			D._over(99.0)
		print("PAIRSIMPLE ANYWHERE %s: %d times, wrong %d, the longest %.1f s" % [k, int(_a("tries", "40")), bad, longest])
	print("PAIRSIMPLE ANYWHERE %s" % ("all end, and both stand" if wrong == 0 else "%d WRONG" % wrong))
	h.auto_dir = Vector2.ZERO
	RenderingServer.render_loop_enabled = true


# --- one is dead, and then the other ------------------------------------------------------------------------------------------------------------------------------------

func _ends() -> void:
	var first = sa if _a("pose", "quill") == "scraper" else ql
	var other = ql if first == sa else sa
	await _stage(_a("stage", "stabs" if first == ql else "snap"))
	D.quiet = 99.0
	var every := float(_a("every", "0.2"))
	var wild := float(_a("wild", "14"))
	var from := float(_a("from_t", "0"))
	var till := float(_a("till_t", "99"))
	var t := 0.0
	var due := 0.0
	var fell := false
	var was := ""
	# (`--down=1`: the blow falls as he lies on his side, or her beak sticks)
	if _a("down") == "1":
		D._begin("shot" if first == sa else "stabs")
		h.unhurt = true
		while not D.ph in ["back", "stuck"]:
			await M.get_tree().process_frame
		await _secs(0.5)
	first.life = 1.0
	first.hurt(50.0)
	while t < wild + 6.0:
		if t >= wild and not fell and D.at == "" and is_instance_valid(other) and not other.dead:
			fell = true
			other.life = 1.0
			other.hurt(50.0)
			print("PAIRSIMPLE ends: %.2f the other falls" % t)
			wild = t
		var now_ := "%s %s %d" % [D.at, D.ph, D._n]
		if now_ != was:
			was = now_
			print("PAIRSIMPLE ends: %.2f %s; he shows %s" % [t, now_, str(other.h2.pic) if is_instance_valid(other) and not other.dead else "nothing"])
		if t >= due and t >= from and t < till:
			due = maxf(due + every, t)
			await _snap("end_%05d" % roundi(t * 1000.0))
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		h.unhurt = true
	print("PAIRSIMPLE ends: %.2f s in all" % t)


# --- the pictures for the report --------------------------------------------------------------------------------------------------------------------------------------

## [name, scene, where each stands, the moment of its sign, the moment of its blow, where the hero goes in between (tiles, from where he stood)]
func _stills() -> void:
	var shots := [
		["1_snap", "snap", func(): return D.ph == "do" and D.pt >= 0.64, func(): return D.ph == "do" and D.pt >= 0.84, Vector2(0.5, -1.7)],
		["2_smash", "smash", func(): return D.ph == "do" and D.pt >= 0.86, func(): return D.ph == "stuckin" and D.pt >= 1.26, Vector2(0.3, -2.8)],
		["3_shot", "shot", func(): return D.ph == "coil" and D.pt >= 0.9, func(): return D.ph == "crash" and D.pt >= 0.05 or D.ph == "fly" and not D.yard.lines.all(func(L): return L["whole"]) and D._far - D._gone_by < 5.0, Vector2(1.6, 1.6)],
		["4_stabs", "stabs", func(): return D.ph == "do" and D._n == 2 and D.pt >= 1.5, func(): return D.ph == "do" and D._n == 3 and D.pt >= 1.76, Vector2(-0.4, 1.9)],
		["5_dive", "dive", func(): return D.ph == "sky" and D.pt >= 1.62, func(): return D.ph == "struck" and D.pt >= 0.12, Vector2(-1.6, 1.5)],
		["6_wind", "wind", func(): return D.ph == "beat" and D._n == 1 and D.pt >= 0.95 + 0.5, func(): return D.ph == "beat" and D._n == 2 and D.pt >= 0.95 + 0.80, Vector2.ZERO],
		["7_claw", "wind", func(): return D.at == "claw" and D.ph == "runs" and D.ql.world.distance_to(D._run_end()) < 1.9, func(): return D.at == "claw" and D.ph == "tug" and D.pt >= 0.22, Vector2.ZERO],
		["8_drop", "drop", func(): return D.ph == "sky" and D.pt >= 2.15, func(): return D.ph == "crater" and D.pt >= 0.34, Vector2(2.2, -2.0)],
	]
	for q in shots:
		if _a("pose") != "" and not str(q[0]).get_slice("_", 1) in _a("pose").split(","):
			continue
		await _stage(q[1])
		# (`--washing=0`: as the yard is once the first act is over)
		if _a("washing") == "0":
			D.yard.leaves(0, D.mid, Vector2.ZERO)
			for i in 150:
				await M.get_tree().process_frame
			await _stage(q[1], true)
		D._begin(q[1])
		var got := 0
		var t := 0.0
		var from: Vector2 = h.world
		while t < 12.0 and D.at != "" and got < 2:
			h.unhurt = true
			if (q[2 + got] as Callable).call():
				await _snap("still_%s_%s" % [q[0], "ab"[got]])
				got += 1
				if got == 1 and str(q[0]) == "7_claw":
					h.auto_roll = h.world + Vector2(2.0, 2.0)
				from = h.world
			# (once the sign has been seen he goes out of it)
			h.auto_dir = Vector2.ZERO
			if got == 1 and (q[4] as Vector2) != Vector2.ZERO:
				var way: Vector2 = from + (q[4] as Vector2) - h.world
				if way.length() > 0.2:
					_go(way)
					h.world = h.world.move_toward(from + (q[4] as Vector2), 3.0 * M.get_process_delta_time())
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		h.auto_dir = Vector2.ZERO
		print("PAIRSIMPLE still %s: %d of 2" % [q[0], got])


## A true swipe on the glass, as a thumb makes it: down on the right side, a quick stroke along `way`, up.
func _flick(way: Vector2) -> void:
	var at := Vector2(900, 300)
	var began := Time.get_ticks_msec()
	for i in 6:
		# (a thirtieth of a second a picture, however slowly this machine paints them)
		M._touch.fake_now = began + i * 33
		var e: InputEvent
		if i == 0 or i == 5:
			e = InputEventScreenTouch.new()
			e.pressed = i == 0
		else:
			e = InputEventScreenDrag.new()
			e.relative = way * 30.0
		e.index = 4
		e.position = at + way * 30.0 * mini(i, 4)
		Input.parse_input_event(e)
		await M.get_tree().process_frame
	# (in a check the glass does not go by itself: what it makes of it, once)
	M._touch._process(1.0 / 30.0)
	M._touch.fake_now = -1
	print("PAIRSIMPLE FINGER swiped at %.2f s of being held: the glass asks for %s" % [float(D._him.get("t", -1.0)), M._touch.asked])


## WHERE WILL IT STRIKE? Each sign at half its warning, the hero standing in it.
func _halfway() -> void:
	for q in [["1", "snap", "snap"], ["2", "smash", "smash"], ["3", "shot", "shot"], ["4", "stabs", "stab"], ["5", "dive", "dive"], ["8", "drop", "drop"]]:
		if _a("pose") != "" and not q[1] in _a("pose").split(","):
			continue
		await _stage(q[1])
		D._begin(q[1])
		var t := 0.0
		var done := false
		while t < 12.0 and D.at != "" and not done:
			h.unhurt = true
			h.auto_dir = Vector2.ZERO
			for s in D.now:
				if s["id"] == q[2] and float(s["k"]) >= 0.5 and not done:
					done = true
					await _snap("half_%s_%s" % [q[0], q[2]])
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		print("PAIRSIMPLE halfway %s: %s" % [q[1], done])


## Both animals, from in front, from the side, from behind, beside the hero and the Stoker (as he is painted anew), all of them facing the same way.
func _beside() -> void:
	await _stage("snap")
	var SA = load("res://scripts/stoker_anew.gd")
	var art = load("res://scripts/baked_figure.gd").new(M._monsters._figures_dir, "stoker_anew", {"stoker_anew": SA.lists_of("stoker_anew")})
	var st := Sprite2D.new()
	st.centered = false
	st.material = SA.ink()
	M._monsters.stands.add_child(st)
	for b in D.yard.baskets:
		if is_instance_valid(b):
			b.visible = false
	D.rests = true
	var side := Vector2(1, -1).normalized()
	for n in 3:
		var f: Vector2 = [Vector2(0.7071, 0.7071), Vector2(0.7071, -0.7071), Vector2(-0.7071, -0.7071)][n]
		# (they stand in one row across the picture: from the side the long one needs more room)
		var at: Array = [[-2.9, 0.0, 2.2, 4.6], [-3.9, 0.35, 2.7, 5.1], [-2.9, 0.0, 2.2, 4.6]][n]
		for i in 50:
			sa.world = home + side * float(at[0])
			ql.world = home + side * float(at[1])
			h.world = home + side * float(at[2])
			h._place()
			h.face = f
			for m in [sa, ql]:
				m.face = f
				m.h2.clock = 0.4 + i * 0.03
				m.h2.stands(m)
			var w: Vector2 = home + side * float(at[3])
			var fr: Dictionary = art.frame(f.x, f.y, "idle", 0)
			if fr.get("tex") != null:
				st.texture = fr["tex"]
				st.scale = Vector2.ONE * float(fr["scale"])
				st.offset = fr["offset"]
				st.flip_h = bool(fr.get("flip", false))
				if fr.has("region"):
					st.region_enabled = true
					st.region_rect = fr["region"]
			st.position = Iso.to_screen(w.x, w.y)
			await M.get_tree().process_frame
		await _snap("beside_%d" % n)
	D.rests = false


# --- is he struck where it trembled, and only there ----------------------------------------------------------------------------------------------------------------------

func _signs() -> void:
	RenderingServer.render_loop_enabled = _a("pictures") == "1"
	var tries := int(_a("tries", "40"))
	var wrong := 0
	for k in Array(_a("pose", "snap,smash,shot,stabs,dive,drop").split(",")):
		var tally := {}
		for n in tries:
			await _stage(k)
			D._begin(k)
			h.practice = true
			var t := 0.0
			var put := {}
			while t < 9.0 and D.at != "":
				h.unhurt = false
				h.life = h.max_life
				h.barrier = h.max_barrier
				h._invuln = 0.0
				h.auto_dir = Vector2.ZERO
				for q in D.now.duplicate():
					var id: String = q["id"]
					# (its last tenth: he is set down somewhere round its rim)
					if float(q["in"]) < (0.2 if id.begins_with("wave") else 0.1) and float(q["in"]) > 0.0 and not put.has(id + str(D._n)) and (k != "smash" or id == ["smash", "wave0", "wave1"][n % 3]):
						var S: Dictionary = q["shape"]
						for g in 60:
							var o: Vector2 = S["at"]
							var R := 1.0 + (float(S["size"][0]) if int(S["kind"]) == Room.DISC else float(S["size"][1]))
							var p: Vector2 = o + Vector2.from_angle(randf() * TAU) * R * sqrt(randf())
							if absf(Room.off(S, p)) < 0.8 and D.now.all(func(x): return absf(Room.off(x["shape"], p)) > 0.06) and h._clear(p.x, p.y) and D._out_of(sa, p) == Vector2.ZERO and D._out_of(ql, p) == Vector2.ZERO:
								h.world = p
								h._place()
								# (inside any of the signs that stand is inside)
								put[id + str(D._n)] = [p, D.now.any(func(x): return Room.off(x["shape"], p) < 0.0), id, D.dealt.size()]
								break
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				for key in put.keys():
					var Q: Array = put[key]
					if Q.size() == 4:
						Q.append(0.0)
					Q[4] += M.get_process_delta_time()
					# (the claws and their two waves are one blow: whoever one of them has struck the others let be)
					var by: Array = D.dealt.slice(int(Q[3]))
					if Q.size() == 5 and (Q[2] in by or k == "smash" and ("waves" in by or "smash" in by)):
						Q.append(true)
				if not put.is_empty() and put.values().all(func(Q): return Q.size() > 5 or Q.size() == 5 and Q[4] > (0.75 if k in ["smash", "shot"] else 0.3)):
					for Q in put.values():
						var T: Array = tally.get_or_add(Q[2], [0, 0, 0, 0])
						var hit: bool = Q.size() > 5
						T[0 if Q[1] else 1] += 1
						if Q[1] != hit:
							print("PAIRSIMPLE SIGN WRONG %s: set down %.2f from her or him, moved %.2f since" % [Q[2], minf((Q[0] as Vector2).distance_to(sa.world), (Q[0] as Vector2).distance_to(ql.world)), h.world.distance_to(Q[0])])
							T[2 if Q[1] else 3] += 1
							wrong += 1
					put.clear()
					if k != "stabs":
						break
				if k == "stabs" and D.ph != "do" and t > 1.0 and D._n >= 3:
					break
			D._over(99.0)
		for id in tally:
			var T: Array = tally[id]
			print("PAIRSIMPLE SIGN %s: set down inside %d times, struck %d; outside %d times, struck %d" % [id, T[0], T[0] - T[2], T[1], T[3]])
	print("PAIRSIMPLE SIGNS %s" % ("all as shown" if wrong == 0 else "%d WRONG" % wrong))
	RenderingServer.render_loop_enabled = true


# --- a whole fight, played --------------------------------------------------------------------------------------------------------------------------------------------

## THE HAND: a player with his wits about him, not a machine. He sees what trembles `REACT` after it begins, one time in `BLIND` not at all; he walks out of it, or swipes if walking is too late;
## else he goes for the one that lies open, stuck or dizzy, or the nearer, stands at its side and strikes. In the claw he swipes after `SWIPE` seconds.
var REACT := 0.42
var BLIND := 7
var SWIPE := 1.0
var _saw := {}
var _blind := {}
var _roll_due := 0.0
var _pick = null
var _never := false
var _n_seen := 0
var _held_n := 0
var _was_held := false

func _hand(dt: float) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	_roll_due -= dt
	var p: Vector2 = h.world
	var held: bool = not D._him.is_empty()
	if held and not _was_held:
		_held_n += 1
	_was_held = held
	if held:
		if not _never and D._him["what"] == "held" and float(D._him["t"]) > SWIPE and not (_a("speared") == str(_held_n)):
			h.auto_roll = p + Vector2(1.5, 1.5)
		return
	var hot: Array = []
	var ids := {}
	for q in D.now:
		var id: String = q["id"]
		ids[id] = true
		if not _saw.has(id):
			_saw[id] = 0.0
			_n_seen += 1
			_blind[id] = _never or BLIND > 0 and _n_seen % BLIND == 0
		_saw[id] = float(_saw[id]) + dt
		if float(_saw[id]) >= REACT and not _blind[id]:
			hot.append(q)
	for id in _saw.keys():
		if not ids.has(id):
			_saw.erase(id)
	for w in D._waves:
		if not _never:
			hot.append({"id": "running", "shape": D.box(w["o"], w["u"], float(w["gone"]) - 0.3, minf(float(w["far"]), float(w["gone"]) + 3.0), D.WAVE["wide"]), "in": 0.15})
	var worst = null
	for q in hot:
		if Room.off(q["shape"], p) < 0.35 and (worst == null or float(q["in"]) < float(worst["in"])):
			worst = q
	if worst != null:
		var best := Vector2.ZERO
		var least := INF
		for i in 16:
			var w := Vector2.from_angle(TAU * i / 16.0)
			var d := 0.0
			while d < 6.0:
				d += 0.15
				var q := p + w * d
				if not h._clear(q.x, q.y):
					d = INF
					break
				if Room.off(worst["shape"], q) > 0.4:
					break
			if d >= 6.0:
				continue
			var end := p + w * d
			var cost := d + (2.0 if hot.any(func(x): return Room.off(x["shape"], end) < 0.2) else 0.0) + 0.10 * end.distance_to(D.mid)
			for m in [sa, ql]:
				if D.up(m) and not m.h2.gone and end.distance_to(m.world) < 1.2:
					cost += 1.0
			if cost < least:
				least = cost
				best = w * d
		if best != Vector2.ZERO:
			if best.length() / 4.4 > float(worst["in"]) - 0.06 and _roll_due <= 0.0 and h.held <= 0.0:
				h.auto_roll = p + best.normalized() * maxf(2.4, best.length() + 0.7)
				_roll_due = 3.2
			else:
				_go(best)
			return
	var foe = _foe()
	if foe == null:
		return
	var to: Vector2 = foe.world - p
	h._turn(to.normalized())
	var reach: float = float(foe.r) + 1.0
	var spot := _side_of(foe, reach)
	var way: Vector2 = spot - p
	var in_reach: bool = to.length() < reach + 0.55
	h.auto_attack = in_reach
	h.auto_whirl = in_reach and float(h.readiness()["whirl"]) >= 1.0 and D.open_k(foe) > 1.0
	if way.length() > (0.35 if not in_reach else 1.3) and not hot.any(func(x): return Room.off(x["shape"], p + way.normalized() * 0.7) < 0.2 and Room.off(x["shape"], p) > 0.2):
		_go(way)


func _foe():
	var got = null
	var least := INF
	for m in [sa, ql]:
		if not D.up(m) or m.h2.gone or m.h2.high > 30.0:
			continue
		var d: float = h.world.distance_to(m.world) - (5.0 if D.open_k(m) > 1.0 else 0.0) - (0.9 if m == _pick else 0.0)
		# (not into what is about to strike)
		if D.at != "" and m == D._lead() and D.open_k(m) <= 1.0:
			d += 0.8
		if d < least:
			least = d
			got = m
	_pick = got
	return got


## His place by it: at its flank, on the side he is on, rather to the left or right of it as we see it than before or behind it.
func _side_of(m, r: float) -> Vector2:
	var best: Vector2 = h.world
	var least := INF
	for i in 16:
		var u := Vector2.from_angle(TAU * i / 16.0)
		var p: Vector2 = m.world + u * r
		if not h._clear(p.x, p.y):
			continue
		var c: float = p.distance_to(h.world) + 1.1 * maxf(0.0, u.dot(m.face)) + 1.3 * absf(u.x + u.y) * 0.7071 + 0.12 * p.distance_to(D.mid)
		if c < least:
			least = c
			best = p
	return best


## One fight from now to its end. What is written down of it: every scene with when it begins, the openings, the pauses, what each two seconds were.
func _plays(secs: float) -> Dictionary:
	var t := 0.0
	var R := {"line": [], "open": 0.0, "opens": [], "idle": 0.0, "idle_most": 0.0, "at": {}, "low": 1.0, "flasks": 0, "worst": 0.0, "blows": 0, "first": -1.0, "out": 0.0}
	var was := ""
	var idle := 0.0
	var open_was := false
	var life_was: float = h.life + h.barrier
	var whole: float = h.max_life + h.max_barrier
	var after := 0.0
	var due := Time.get_ticks_msec()
	while t < secs:
		await M.get_tree().process_frame
		var dt: float = M.get_process_delta_time()
		t += dt
		if _a("pace") == "1":
			# (no faster than on a phone: the pictures are let go of by the clock on the wall)
			due += roundi(dt * 1000.0)
			if due > Time.get_ticks_msec():
				OS.delay_msec(due - Time.get_ticks_msec())
		if _a("trace") == "1" and int(t / 2.0) != int((t - dt) / 2.0):
			print("PAIRSIMPLE   %.0f s: at %s %s; his life %s, hers %s; the hero %d and %d, %.1f from him, %.1f from her" % [t, D.at, D.ph, _left(sa), _left(ql), h.life, h.barrier, h.world.distance_to(sa.world) if D.up(sa) else -1.0, h.world.distance_to(ql.world) if D.up(ql) else -1.0])
		preload("res://scripts/pair_signs_log.gd").step(D, h)
		var held := 0
		for m in [sa, ql]:
			if is_instance_valid(m) and m.art != null:
				for sh in m.art.sheets:
					held += sh.get_width() * sh.get_height() if sh != null else 0
		if held > int(R.get("held", 0)) and _a("trace") == "mem" and held > 60e6:
			var by := {}
			for m in [sa, ql]:
				if is_instance_valid(m):
					for g in m.art._groups:
						for i in m.art._groups[g]:
							if m.art.sheets[int(i)] != null:
								var q := "%s %s" % [m.art.name, str(m.art._names.keys()[int(str(g).get_slice(":", 1))])]
								var sh = m.art.sheets[int(i)]
								by[q] = float(by.get(q, 0.0)) + sh.get_width() * sh.get_height() / 1e6
			var ks := by.keys()
			ks.sort_custom(func(x, y): return by[x] > by[y])
			print("PAIRSIMPLE MEM %.1f MB at %.1f s, %s %s: %s" % [held / 1e6, t, D.at, D.ph, " ".join(ks.slice(0, 22).map(func(k): return "%s %.1f" % [k, by[k]]))])
		R["held"] = maxi(int(R.get("held", 0)), held)
		if not D.up(sa) and not D.up(ql):
			h.auto_dir = Vector2.ZERO
			h.auto_attack = false
			h.auto_whirl = false
			if after == 0.0:
				R["t"] = t
				Bare.mark("falls")
			after += dt
			if after > float(_a("after", "0.2")):
				break
			continue
		if (not D.up(sa) or not D.up(ql)) and float(R["first"]) < 0.0:
			R["first"] = t
			R["fell"] = "he" if not D.up(sa) else "she"
			Bare.mark("first falls")
		var now_: String = D.at + ("" if D.at != "claw" else (" held" if D.ph in ["lift", "shown", "runs"] else (" tug" if D.ph in ["tug", "free", "runs_late"] else "")))
		if now_ != was:
			(R["line"] as Array).append([snappedf(t, 0.1), now_ if now_ != "" else "-"])
			was = now_
		R["at"][D.at] = float(R["at"].get(D.at, 0.0)) + dt
		if D.at == "" and not D.grieves(sa) and not D.grieves(ql):
			idle += dt
			R["idle"] += dt
			R["idle_most"] = maxf(R["idle_most"], idle)
		else:
			idle = 0.0
		var open_now: bool = D.up(sa) and D.open_k(sa) > 1.0 or D.up(ql) and D.open_k(ql) > 1.0
		if open_now:
			R["open"] += dt
			if not open_was:
				(R["opens"] as Array).append(snappedf(t, 0.1))
		open_was = open_now
		var now_life: float = h.life + h.barrier
		if now_life < life_was - 1.0:
			R["blows"] += 1
			R["worst"] = maxf(R["worst"], (life_was - now_life) / whole)
		life_was = now_life
		R["low"] = minf(R["low"], h.life / h.max_life)
		if h.life < h.max_life * 0.4 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			R["flasks"] += 1
			life_was = h.life + h.barrier
		if not h.alive:
			R["fell_at"] = t
			break
		if D.grieves(sa) or D.grieves(ql):
			_stands_off()
		else:
			_hand(dt)
	R["t"] = R.get("t", t)
	R["count"] = D.count
	R["left"] = [_left(sa), _left(ql)]
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	return R


func _left(m) -> int:
	return 0 if not is_instance_valid(m) or m.dead else maxi(1, roundi(100.0 * m.life / m.max_life))


## While the one that is left looks at the other he stands off, and sees it.
func _stands_off() -> void:
	h.auto_attack = false
	h.auto_whirl = false
	var off: Vector2 = h.world - D._lies
	if off.length() < 3.0:
		_go(off if off.length() > 0.1 else Vector2(1, -1))
	else:
		_go(Vector2.ZERO)
		h._turn(-off.normalized())


func _fights() -> void:
	_never = _a("hand") == "never"
	REACT = float(_a("react", "0.6" if _a("hand") != "good" else "0.35"))
	BLIND = 0 if _a("hand") == "good" else 7
	var all := {}
	_no_entrance()
	for n in int(_a("n", "2")):
		seed(100 + 17 * n + int(_a("seed", "0")))
		await _floor13()
		_taught()
		for m in M._monsters.list.duplicate():
			if m != sa and m != ql:
				M._monsters.list.erase(m)
				m.queue_free()
		for m in [sa, ql]:
			m.waits = false
			m.wake_up()
		h.world = M._free_near(D.sa.world + Vector2(4.0, 1.5))
		h._place()
		h.unhurt = false
		h.practice = false
		h.life = h.max_life
		h.barrier = h.max_barrier
		M.loot.potions = M.loot.POTIONS
		RenderingServer.render_loop_enabled = _a("pictures") == "1"
		_saw = {}
		_blind = {}
		var lives := [sa.max_life, ql.max_life]
		var R: Dictionary = await _plays(float(_a("secs", "200")))
		RenderingServer.render_loop_enabled = true
		var plain: float = (float(R["at"].get("snap", 0.0)) + float(R["at"].get("stabs", 0.0))) / maxf(1.0, float(R["t"]))
		print("PAIRSIMPLE FIGHT %d %s %s: %.1f s, left %s of lives %s; %s fell first at %.1f s; the hero: %d blows, the worst %d%%, lowest %d%%, flasks %d%s; plain moves %d%% of the time; %d openings, %d%% of the time, at %s; pauses %.1f s in all, the longest %.1f" % [n, h.cls, _a("hand", "middling"), R["t"], R["left"], lives, R.get("fell", "none"), R["first"], R["blows"], roundi(100.0 * float(R["worst"])), roundi(100.0 * float(R["low"])), R["flasks"], (", HE FELL at %.1f s" % float(R["fell_at"])) if R.has("fell_at") else "", roundi(100.0 * plain), (R["opens"] as Array).size(), roundi(100.0 * float(R["open"]) / maxf(1.0, float(R["t"]))), R["opens"], R["idle"], R["idle_most"]])
		print("PAIRSIMPLE   %s" % " | ".join((R["line"] as Array).map(func(x): return "%.1f %s" % x)))
		print("PAIRSIMPLE   the most of their pictures held at once: %.1f MB" % (int(R["held"]) / 1e6))
		print("PAIRSIMPLE   used and struck: %s" % " ".join((R["count"] as Dictionary).keys().map(func(k): return "%s %d/%d" % [k, R["count"][k][0], R["count"][k][1]])))
		for k in R["count"]:
			var a: Array = all.get_or_add(k, [0, 0])
			a[0] += int(R["count"][k][0])
			a[1] += int(R["count"][k][1])
	print("PAIRSIMPLE ALL %s" % " ".join(all.keys().map(func(k): return "%s %d/%d" % [k, all[k][0], all[k][1]])))


## (tools/clean_film.sh pair) From before the entrance on.
## THEY COME IN, as the game has it: the hero walks up to the yard, the scene takes him.
func _rise() -> void:
	await _floor13()
	h.unhurt = true
	h.world = M._spot_near(sa.world, 9.2, sa.world)
	h._place()
	_taught()
	RenderingServer.render_loop_enabled = false
	# (each time an entrance begins, by the clock of this check)
	var came: Array = []
	var was := [false]
	var clock := [0.0]
	var look := func() -> void:
		clock[0] += M.get_process_delta_time()
		var on := false
		for m in [sa, ql]:
			if is_instance_valid(m) and m.cine != null and is_instance_valid(m.cine) and not m.cine.waiting:
				on = true
		if on and not was[0]:
			came.append(snappedf(clock[0], 0.1))
		was[0] = on
	M.get_tree().process_frame.connect(look)
	while clock[0] < 40.0 and (came.is_empty() or was[0]):
		if sa.waits and (sa.cine == null or sa.cine.waiting):
			_go(sa.world - h.world)
		else:
			h.auto_dir = Vector2.ZERO
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	await _secs(4.0)
	var level: int = int(preload("res://scripts/portal_run.gd").level(M))
	var there: Vector2 = h.world
	# (he falls as in play, and is asked: main.gd has him up at once in most checks)
	h.stays_down = true
	h.unhurt = false
	h._invuln = 0.0
	h.life = 0.0
	h._fall()
	var t := 0.0
	while t < 6.0 and (M._revive == null or M._revive.state != "asking"):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var asked: bool = M._revive != null and M._revive.state == "asking"
	# (nothing tapped by accident as it comes up)
	await _secs(1.5)
	if asked:
		M._revive.press("yes")
	await _secs(1.0)
	var up: bool = h.alive and h.world.distance_to(there) < 3.0
	h.unhurt = true
	await _secs(5.0)
	# (off to the yard's edge, and at them again)
	h.world = M._spot_near(sa.world, 9.2, sa.world)
	h._place()
	await _secs(2.0)
	for i in 180:
		_go(sa.world - h.world)
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	await _secs(6.0)
	M.get_tree().process_frame.disconnect(look)
	var fights: bool = not sa.waits and not ql.waits and not sa.dead and not ql.dead and int(D._n) >= 0
	print("PAIRSIMPLE RISE level %d in %s: entrances begun at %s; asked %s, up again where he lay %s; both fight on %s; moves since: %s  %s" % [level, M.place, came, asked, up, fights, D.count, "OK" if came.size() == 1 and asked and up and fights else "WRONG"])


func _entrance() -> void:
	await _floor13()
	h.unhurt = true
	h.world = M._spot_near(sa.world, 9.2, sa.world)
	h._place()
	_taught()
	print("PAIRSIMPLE ENTRANCE he waits: %s, she %s; scene %s; yard's middle %s" % [sa.h2.pic, ql.h2.pic, sa.has_meta("pair_anew_scene"), D.mid])
	var w := 0.0
	var due := float(_a("from", "0"))
	var every := float(_a("every", "0.2"))
	var till := float(_a("till", "11"))
	var began := -1.0
	var mem0 := Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6
	var most := 0.0
	var ended := -1.0
	var hurt := 0.0
	var life0: float = h.life
	RenderingServer.render_loop_enabled = false
	while w < 40.0:
		# (once the scene has him his feet are the scene's)
		if sa.waits and (sa.cine == null or sa.cine.waiting):
			_go(sa.world - h.world)
		elif sa.cine == null:
			h.auto_dir = Vector2.ZERO
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
		var c = sa.cine
		if c != null and not c.waiting:
			if began < 0.0:
				began = w
				print("PAIRSIMPLE ENTRANCE begins at %.1f s, the hero %.1f from the middle" % [w, h.world.distance_to(D.mid)])
		elif began >= 0.0 and ended < 0.0:
			ended = w - began
			print("PAIRSIMPLE ENTRANCE over after %.2f s: he %s at %s, she %s at %s, the hero at %s (from the middle)" % [ended, sa.h2.pic, (sa.world - D.mid).snapped(Vector2(0.1, 0.1)), ql.h2.pic, (ql.world - D.mid).snapped(Vector2(0.1, 0.1)), (h.world - D.mid).snapped(Vector2(0.1, 0.1))])
		hurt = maxf(hurt, life0 - h.life)
		most = maxf(most, Performance.get_monitor(Performance.RENDER_TEXTURE_MEM_USED) / 1e6)
		if began >= 0.0:
			var t := w - began
			if t > till:
				break
			# (drawn only for the two pictures before each one kept: needs --fixed-fps)
			RenderingServer.render_loop_enabled = _a("pictures") != "0" and t >= due - 0.07
			if t >= due and _a("pictures") != "0":
				due += every
				await _snap("in_%05d" % roundi(t * 1000.0))
	RenderingServer.render_loop_enabled = true
	print("PAIRSIMPLE ENTRANCE most held %.1f MB, %.1f as he came in; harm done to him %.0f; scene left: %s; first scene of the fight: %s" % [most, mem0, hurt, sa.has_meta("pair_anew_scene"), D.told])


func _film() -> void:
	REACT = float(_a("react", "0.42"))
	BLIND = int(_a("blind", "7"))
	SWIPE = float(_a("swipe", "1.1"))
	await _floor13()
	h.unhurt = true
	h.world = M._spot_near(sa.world, 8.2, sa.world)
	h._place()
	M.loot.derive()
	_taught()
	if Bare.ON:
		Bare.plain(h, Array(_a("words", "power").split(",")), true, ["power"])
		Bare.wordless(M)
		Bare.hears(M, sa)
	Bare.mark("begin")
	var w := 0.0
	while w < 30.0 and (sa.waits or sa.cine != null):
		h.unhurt = true
		if sa.cine == null or sa.cine.waiting:
			_go(sa.world - h.world)
		await M.get_tree().process_frame
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = M.loot.POTIONS
	h.unhurt = false
	Bare.mark("fight")
	var R: Dictionary = await _plays(float(_a("secs", "130")))
	Bare.mark("end")
	if Bare.ON:
		Bare.heard(dir)
	print("PAIRSIMPLE FILM %.1f s; %s" % [R["t"], " | ".join((R["line"] as Array).map(func(x): return "%.1f %s" % x))])
	print("PAIRSIMPLE   used and struck: %s; blows on him %d, the worst %d%%, flasks %d%s" % [R["count"], R["blows"], roundi(100.0 * float(R["worst"])), R["flasks"], (", HE FELL at %.1f s" % float(R["fell_at"])) if R.has("fell_at") else ""])
