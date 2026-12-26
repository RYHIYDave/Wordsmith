## THE CENSOR'S FIGHT WITH THE SCULPTURES, IN THE RUNNING GAME (`--only=censculp --newfights=censor --censorlight=1 --censorbusts=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 15, his hall.
##   `--what=hall`    the busts as they stand: the whole hall, each group near, one in each of its states
##   `--what=stroke`  his stroke through a group, picture by picture (`--at=<seconds,...>` from the blow on)
##   `--what=great`   his stroke against a great one
##   `--what=heads`, `--what=bodies`, `--what=cross`   each of the new great moves, the hero standing, at the seconds POSES2 says (`--dark=1` in his dark)
##   `--what=entrance` how he comes in (with `--bossintros=1`), at the seconds `--at` says of it
##   `--what=way`     NOBODY GOES THROUGH THEM: the hero sent at each bust from eight sides, he glided about for a minute: a line each, WRONG where one was in the other
##   `--what=rules`   the rules of the busts: strokes that meet one break it, great ones never, the lee and the eyes only of whole ones, all whole again for a second try. A line each
##   `--what=fight`   as check_censor_anew.gd's; at its end the counts: plain strokes, great moves, busts broken, the longest time without a great move
extends "res://scripts/check_censor_anew.gd"

const Busts := preload("res://scripts/act2/censor_busts.gd")
const Bodies := preload("res://scripts/act2/censor_bodies.gd")
const Light := preload("res://scripts/act2/censor_light.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "hall"
	_season()
	M.go_to("floor15", "down")
	await M._wait(1.0)
	h = M.hero
	for m in M._monsters.list:
		if is_instance_valid(m) and m.boss:
			boss = m
	if boss == null or not Busts.here():
		print("CENSCULP WRONG: %s" % ("no boss" if boss == null else "no busts"))
		return
	if M._touch != null:
		M._touch.set_process(false)
	# (`--clean=1`: nothing of ours in the picture)
	if M._arg("clean") == "1":
		M.get_tree().process_frame.connect(_bare)
		if boss.has_method("set_meta"):
			boss.words = []
	if what != "fight":
		if what != "entrance":
			M.get_tree().process_frame.connect(_awake)
		# (nothing is drawn between two pictures: many times as quick here; needs --fixed-fps)
		_drawn(false)
	match what:
		"hall":
			await _hall()
		"stroke", "great":
			await _through(what == "great")
		"heads":
			await _move(9, "heads")
		"bodies":
			await _move(10, "bodies")
		"cross":
			await _move(1, "cross")
		"way":
			await _no_way()
		"swing":
			await _swing_is_drawn()
		"rules":
			await _rules()
		"entrance":
			await _entrance()
		"fight":
			# (`--fast=1`: nothing drawn, for the counts alone)
			if M._arg("fast") == "1":
				_drawn(false)
			await _fight()
			_counts()


func _drawn(on: bool) -> void:
	RenderingServer.render_loop_enabled = on or DisplayServer.get_name() == "headless"


func _snap(name: String) -> void:
	var was := RenderingServer.render_loop_enabled
	_drawn(true)
	await super(name)
	_drawn(was)


func _zoom(z: float, at := Vector2.INF) -> void:
	h.look_zoom_want = z
	h.look_zoom = z
	if at != Vector2.INF:
		h.look_want = Iso.to_screen(at.x, at.y) - (h.position + Vector2(0, -24))
		h.look_up = h.look_want


## His fight's own eye left out of it for a picture of the hall.
func _hold_eye(z: float, at: Vector2, secs: float) -> void:
	var t := 0.0
	if boss.has_meta("censor_hall"):
		boss.get_meta("censor_hall").eye_off = true
	while t < secs:
		_calm()
		_zoom(z, at)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
		_zoom(z, at)


func _settle() -> void:
	h.unhurt = true
	boss.waits = false
	boss.cine = null
	_taught()
	boss.world = Vector2(31.0, 33.0)
	h.world = Vector2(33.6, 33.2)
	h._place()
	await _wait_calm(0.4)
	if boss.h2.act != null:
		boss.h2.act = null
		boss.state = "chase"
	if M._arg("dark") == "1":
		boss.h2.phase = 2
		boss.h2.light.night = true
		boss.h2.light.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
		boss.h2.light.dark = 1.0
	await _wait_calm(1.2)


func _hall() -> void:
	await _settle()
	if M._arg("boss_at") != "":
		boss.world = Vector2(float(M._arg("boss_at").get_slice(",", 0)), float(M._arg("boss_at").get_slice(",", 1)))
	if M._arg("hero_at") != "":
		h.world = Vector2(float(M._arg("hero_at").get_slice(",", 0)), float(M._arg("hero_at").get_slice(",", 1)))
		h._place()
	var big: float = float(M._arg("zoom")) if M._arg("zoom") != "" else 2.0
	var C = M.get_viewport().get_camera_2d()
	print("CENSCULP the camera %s" % C)
	await _hold_eye(0.62, Vector2(33, 31.5), 0.8)
	await _snap("hall")
	for g in range(0, 9):
		if big > 2.5:
			boss.world = Vector2(33.0, 22.5)
		await _hold_eye(big, Busts.live.middle(g) - Vector2.ONE * (0.9 if big > 2.5 else 0.0), 0.5)
		await _snap("group%d" % g)
	# (its four states, in one group)
	var W: Array = Busts.live.standing(2, Busts.WHOLE)
	W[0]["ink"] = 0.5
	W[0]["ink_to"] = 0.5
	W[1]["ink"] = 1.0
	W[1]["ink_to"] = 1.0
	Busts.live.smash(W[2], Vector2(1, -0.2), 1.0, "check")
	await _hold_eye(2.0, Busts.live.middle(2), 1.6)
	await _snap("states")


## WHERE HIS BRUSH IS SAID TO BE (assets/fx/censor_swing.json) AND WHERE IT IS DRAWN (assets/monsters/censor_anew_brush.json): from all eight sides, all quick moments, in dots.
func _swing_is_drawn() -> void:
	await _settle()
	var Anew = preload("res://scripts/censor_anew.gd")
	var R = boss.h2.get_script()
	var worst := 0.0
	var all := 0.0
	var n := 0
	for l in R.swing():
		if l == "cross":
			continue
		var far := 0.0
		for side in 8:
			boss.face = Vector2.from_angle(PI / 4.0 * side + 0.2)
			for q in R.swing()[l]:
				# (his pictures: thirty a second; those moments that are one)
				var i: float = float(q[0]) * boss.art.fps(l)
				if absf(i - roundf(i)) > 0.02:
					continue
				boss._list = l
				boss._anim_t = roundf(i) / boss.art.fps(l) + 0.001
				var H: Array = R.hair_at(boss, q)
				var mid: Vector3 = (H[0] + H[1]) / 2.0
				var at: Vector2 = Iso.to_screen(mid.x, mid.y) - Iso.to_screen(boss.world.x, boss.world.y) - Vector2(0, mid.z * 39.19)
				var d := at.distance_to(Anew.brush(boss))
				far = maxf(far, d)
				all += d
				n += 1
		worst = maxf(worst, far)
		print("CENSCULP %s: said and drawn at most %.1f dots apart" % [l, far])
	print("CENSCULP swing: %d moments, %.1f dots apart in the middle, %.1f at most" % [n, all / maxf(1.0, n), worst])


## He is set before a group, his stroke goes through it.
func _through(great: bool) -> void:
	await _settle()
	var g := int(M._arg("group")) if M._arg("group") != "" else (7 if great else 2)
	var c: Vector2 = Busts.live.middle(g)
	var from: Vector2 = (Vector2(33, 31.5) - c).normalized().rotated(float(M._arg("turn")) if M._arg("turn") != "" else 0.35)
	boss.world = c + from * 3.0
	h.world = c - from * 1.7 if not great else c + from * 1.3 + from.orthogonal()
	if not M._monsters.clear(h.world.x, h.world.y, 0.35, false):
		h.world = M._free_near(h.world)
	h._place()
	await _wait_calm(0.8)
	boss.face = -from
	print("CENSCULP he %s, the hero %s, the group %s: %d stand" % [boss.world, h.world, c, Busts.live.standing(g, Busts.WHOLE).size()])
	var A: Array = [-0.3, 0.0, 0.05, 0.1, 0.17, 0.25, 0.35, 0.5, 0.75, 1.1, 1.8]
	if M._arg("at") != "":
		A = Array(M._arg("at").split(",")).map(func(q): return float(q))
	h.world = c - from * 1.7 if not great else h.world
	boss.h2.start_act(boss, boss.h2.acts(), 0, h)
	boss.face = -from
	var t := -0.8
	var i := 0
	while i < A.size():
		while t < float(A[i]):
			_calm()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			if t < -0.68:
				boss.h2.a1["vx"] = 0.0
				boss.h2.a1["vy"] = 0.0
			# (`--aside=x,y`: once it is told the hero is beside it, so far from the group's middle)
			elif M._arg("aside") != "" and t > -0.6 and t < 0.0:
				h.world = c + Vector2(float(M._arg("aside").get_slice(",", 0)), float(M._arg("aside").get_slice(",", 1)))
				h._place()
		await _snap("%s_%02d" % ["great" if great else "stroke", i])
		i += 1
	print("CENSCULP broken %s; %d pieces lie" % [Busts.broken, Busts.live.lying.size()])


## [seconds from the act's beginning]
const POSES2 := {
	"heads": [0.3, 0.8, 1.2, 1.4, 1.5, 1.58, 1.66, 1.8, 1.95, 2.1, 2.4, 2.8, 3.4],
	"bodies": [0.3, 0.5, 0.7, 0.95, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 4.0, 4.7, 5.4, 6.2],
	"cross": [0.4, 0.9, 1.3, 1.5, 1.7, 1.9, 2.1, 2.4, 2.7, 3.0, 3.4, 3.7, 4.0, 4.4, 5.0],
}
func _move(i: int, name: String) -> void:
	await _settle()
	var at: Vector2 = Vector2(33.6, 33.2)
	if M._arg("hero_at") != "":
		at = Vector2(float(M._arg("hero_at").get_slice(",", 0)), float(M._arg("hero_at").get_slice(",", 1)))
	h.world = at
	h._place()
	if M._arg("boss_at") != "":
		boss.world = Vector2(float(M._arg("boss_at").get_slice(",", 0)), float(M._arg("boss_at").get_slice(",", 1)))
	if M._arg("dark") != "1" and i == 10:
		boss.h2.phase = 2
	await _wait_calm(0.5)
	if M._arg("group") != "":
		boss.h2.only_group = int(M._arg("group"))
	if i != 1 and not boss.h2._may(boss, i, h):
		print("CENSCULP WRONG: %s may not be made now" % name)
	boss.h2.start_act(boss, boss.h2.acts(), i, h)
	var A: Array = POSES2[name]
	if M._arg("at") != "":
		A = Array(M._arg("at").split(",")).map(func(q): return float(q))
	var t := 0.0
	var n := 0
	while n < A.size():
		while t < float(A[n]):
			# (`--then=1`: he goes on as he would)
			if boss.h2.act == null and M._arg("then") != "1":
				_calm()
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("%s_%02d" % [name, n])
		n += 1
	print("CENSCULP %s: reached %s, broken %s, bodies %s" % [name, boss.h2.hits, Busts.broken, Bodies.counted])


## The hero comes in by the door, as the game has it; the scene from its first moment.
func _entrance() -> void:
	h.unhurt = true
	_taught()
	h.world = Vector2(22.6, 43.0)
	h._place()
	var A: Array = [0.05, 0.5, 0.9, 1.3, 1.7, 2.2, 2.7, 3.2, 3.6, 4.0, 4.3, 4.6, 4.9, 5.2, 5.5, 5.8, 6.1, 6.24, 6.3, 6.4, 6.55, 6.8, 7.1, 7.4, 7.7, 7.9, 8.2, 8.8]
	if M._arg("at") != "":
		A = Array(M._arg("at").split(",")).map(func(q): return float(q))
	var t := 0.0
	while t < 12.0 and (boss.cine == null or boss.cine.waiting):
		_go(boss.world - h.world)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	print("CENSCULP the scene begins %.1f s after the door, the hero %.1f tiles from him, %.2f s long" % [t, h.world.distance_to(boss.world), boss.cine.long if boss.cine != null else -1.0])
	var i := 0
	while i < A.size() and boss.cine != null:
		while boss.cine != null and boss.cine.t < float(A[i]):
			await M.get_tree().process_frame
		if boss.cine == null:
			break
		await _snap("in_%02d" % i)
		i += 1
	while boss.cine != null:
		await M.get_tree().process_frame
	for k in 20:
		await M.get_tree().process_frame
	await _snap("after")
	print("CENSCULP the scene is over: the row has %d heads, he %s, the hero %s, %.1f tiles apart, his picture %s, waits %s" % [Busts.live.standing(0, Busts.WHOLE).size(), boss.world, h.world, h.world.distance_to(boss.world), boss._list, boss.waits])


func _counts() -> void:
	var U: Dictionary = M._monsters.used
	var plain := int(U.get("cens_stroke", 0))
	var great := 0
	for k in ["cens_heads", "cens_bodies", "cens_cross", "cens_hush", "cens_out", "cens_flood", "cens_light"]:
		great += int(U.get(k, 0))
	var H = boss.h2 if is_instance_valid(boss) else null
	var gap := 0.0
	var was := 0.0
	if H != null:
		for q in H.log_:
			if not str(q[1]) in ["cens:stroke", "cens:take", "cens:blind", "cens:paint"]:
				gap = maxf(gap, float(q[0]) - was)
				was = float(q[0])
		print("CENSCULP HIS ACTS %s" % JSON.stringify(H.log_))
		gap = 0.0
		was = 0.0
		for q in H.blows_:
			gap = maxf(gap, float(q[0]) - was)
			was = float(q[0])
		print("CENSCULP HIS GREAT BLOWS %s" % JSON.stringify(H.blows_))
	print("CENSCULP COUNTS: plain strokes %d, great moves %d (%s), words taken %d, blind %d, painted shut %d; busts broken %s; bodies %s; longest between two great blows %.1f s" % [plain, great, U, int(U.get("cens_take", 0)), int(U.get("cens_blind", 0)), int(U.get("cens_paint", 0)), Busts.broken, Bodies.counted, gap])


var _wrong := 0
func _say(ok: bool, what: String) -> void:
	if not ok:
		_wrong += 1
	print("CENSCULP %s %s" % ["ok" if ok else "WRONG", what])


func _no_way() -> void:
	await _settle()
	var in_it := 0
	var tried := 0
	for b in Busts.live.list:
		for k in 3:
			var f := Vector2.from_angle(TAU * (k + 0.37 * int(b["i"])) / 3.0)
			var from: Vector2 = b["at"] - f * 1.1
			if not M._monsters.clear(from.x, from.y, 0.3, false):
				continue
			h.world = from
			h._place()
			tried += 1
			for i in 9:
				h.auto_dir = f
				await M.get_tree().process_frame
				_calm()
				var need: float = float(b["r"]) + 0.2
				var d: Vector2 = h.world - b["at"]
				if (maxf(absf(d.x), absf(d.y)) if b["great"] else d.length()) < need:
					in_it += 1
					break
	h.auto_dir = Vector2.ZERO
	_say(in_it == 0, "the hero sent at %d busts from %d sides: in one %d times" % [Busts.live.list.size(), tried, in_it])
	print("CENSCULP way done: %d wrong" % _wrong)


func _rules() -> void:
	await _settle()
	var B = Busts.live
	_say(B.standing(-1, Busts.WHOLE).size() == 30 or Busts.row_struck, "all of them whole: %d" % B.standing(-1, Busts.WHOLE).size())
	_say(Light.GROUPS.size() == 8, "the light is told of eight groups")
	var gi := 1
	var c: Vector2 = Light.GROUPS[gi][0]
	var at: Vector2 = Vector2(33, 31.5)
	var behind: Vector2 = c + (c - at).normalized() * 1.2
	_say(Light.whole(gi) and Light.lee(at, behind), "behind a whole group the Hush does not reach him")
	# (a stroke that meets one)
	var g2: Vector2 = B.middle(2)
	var from := (Vector2(33, 31.5) - g2).normalized()
	boss.world = g2 + from * 3.0
	h.world = Vector2(33, 36)
	h._place()
	boss.face = -from
	var n: int = B.standing(2, Busts.WHOLE).size()
	var p: Dictionary = boss.h2.bar(boss, boss.world - from * 0.6, -from, 5.0, 0.3, 1.0)
	var meets: int = p["busts"].size()
	await _wait_calm(1.0)
	_say(meets > 0 and B.standing(2, Busts.LESS).size() == n - meets, "his stroke met %d of %d and broke %d" % [meets, n, n - B.standing(2, Busts.LESS).size()])
	_say(is_equal_approx(float(p["a"]), 5.0) or float(p["a"]) > 4.0, "and ran on as long as it was: %.1f" % p["a"])
	# (a great one)
	var great: Dictionary = B.list.filter(func(b): return b["g"] == 7)[0]
	boss.world = Vector2(40.0, 30.0)
	var f: Vector2 = (great["at"] - boss.world).normalized()
	var q: Dictionary = boss.h2.bar(boss, boss.world + f * 0.6, f, 7.0, 0.3, 1.0)
	await _wait_calm(1.0)
	_say(great["is"] == Busts.WHOLE and float(q["a"]) < 4.4 and q.has("stop"), "against a great one it ended after %.1f tiles, and that one is whole" % q["a"])
	# (the lee and the eyes: only whole ones)
	var L = boss.h2.light
	for b in B.standing(2, Busts.LESS):
		B.smash(b, Vector2(1, 0), 1.0, "check")
	_say(not Light.whole(gi) and not Light.lee(at, behind), "behind a group with none whole it does")
	boss.h2.phase = 3
	boss.h2._open(boss, gi, at)
	_say(L.open_at(gi) == null, "and it opens no eyes")
	boss.h2._open(boss, 6, at)
	_say(L.open_at(6) != null, "a great one does")
	await _wait_calm(1.2)
	_say(float(great["eyes"]) > 0.9, "and they are light: %.2f" % great["eyes"])
	B.again()
	_say(B.standing(-1, Busts.WHOLE).size() == (22 if Busts.row_struck else 30) and B.lying.is_empty(), "for a second try they are whole again")
	print("CENSCULP rules done: %d wrong" % _wrong)
