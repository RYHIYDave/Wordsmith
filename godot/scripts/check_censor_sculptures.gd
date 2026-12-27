## THE CENSOR'S FIGHT WITH THE SCULPTURES, IN THE RUNNING GAME (`--only=censculp --newfights=censor --censorlight=1 --censorbusts=1 --shots=<dir> --phone=1266x585 --touch=1`): floor 15, his hall.
##   `--what=hall`    the busts as they stand: the whole hall, each group near, one in each of its states
##   `--what=stroke`  his stroke through a group, picture by picture (`--at=<seconds,...>` from the blow on)
##   `--what=great`   his stroke against a great one
##   `--what=heads`, `--what=bodies`, `--what=cross`, `--what=hush`, `--what=flood`   each of the new great moves, the hero standing, at the seconds POSES2 says (`--dark=1` in his dark)
##   `--what=entrance` how he comes in (with `--bossintros=1`), at the seconds `--at` says of it
##   `--what=way`     NOBODY GOES THROUGH THEM: the hero sent at each bust from eight sides, he glided about for a minute: a line each, WRONG where one was in the other
##   `--what=rules`   the rules of the busts: strokes that meet one break it, great ones never, the lee and the eyes only of whole ones, all whole again for a second try. A line each
##   `--what=dark`    THE LIGHT HAS GONE OUT, and what he does then (`--rolled=1`: but one head has rolled; `--hero_at`), at the seconds `--at` counted from the dark
##   `--what=homeward` the strokes that strike out the light, the hero at places all over the hall: how many run straight up the picture, how long they are
##   `--what=risen`   THE HERO FALLS AND GETS UP AGAIN in the middle of each of his moves (ad_revive.gd: the move broken off): he goes on whole and seen, nothing of the hero's is held any more
##   `--what=sky`     LIGHT AND DARK: how the light goes out and comes back, each of its ways
##   `--what=last`    HE FALLS in the middle of a dark, a flood, a Hush, as the light comes back (`--when=`): it goes over, it does not jump
##   `--what=fight`   as check_censor_anew.gd's; at its end the counts: plain strokes, great moves, busts broken, the longest time without a great move
extends "res://scripts/check_censor_anew.gd"

const Busts := preload("res://scripts/act2/censor_busts.gd")
const Bodies := preload("res://scripts/act2/censor_bodies.gd")
const Light := preload("res://scripts/act2/censor_light.gd")
const Sculp := preload("res://scripts/act2/censor_sculptures.gd")
const Cine := preload("res://scripts/boss_cines/censor_anew.gd")


func run(main, hero, d: String) -> void:
	M = main
	h = hero
	dir = d
	seed(int(M._arg("seed")) if M._arg("seed") != "" else 7)
	var what: String = M._arg("what") if M._arg("what") != "" else "hall"
	_season()
	# (the words he carries are dealt with the floor, and one of them makes him a third harder: by the seed too)
	M.visit_next = 9000 + (int(M._arg("seed")) if M._arg("seed") != "" else 7)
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
		"plain":
			await _move(0, "plain")
		"rolls":
			await _a_head_rolls()
		"steals":
			await _move(2, "steals")
		"hush", "flood":
			await _move(3 if what == "hush" else 8, what)
		"way":
			await _no_way()
		"swing":
			await _swing_is_drawn()
		"rules":
			await _rules()
		"risen":
			await _risen()
		"tips":
			await _where_from()
		"dark":
			await _dark()
		"homeward":
			await _homeward()
		"sky":
			await _back_and_forth()
		"last":
			await _last_light()
		"entrance":
			await _entrance()
		"fight":
			# (`--fast=1`: nothing drawn, for the counts alone; `--far=1`: from far)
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
		if l in ["cross", "ink"]:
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
	# (AND THE INK: every place of it that strikes is a place where ink is drawn)
	for l in R.swing()["ink"]:
		if l == "cross":
			continue
		var off := 0.0
		var m := 0
		for side in 8:
			boss.face = Vector2.from_angle(PI / 4.0 * side + 0.2)
			for q in R.swing()["ink"][l]:
				boss._list = l
				boss._anim_t = float(q[0]) + 0.004
				boss._show()
				var D := _dots(_shown(boss._sprite), boss._sprite)
				for i in range(1, q.size(), 3):
					var v: Vector3 = R.hair_at(boss, [0.0, q[i], q[i + 1], q[i + 2], 0.0, 0.0, 0.0])[0]
					var p: Vector2 = boss._sprite.get_parent().to_global(Vector2.ZERO) + Iso.to_screen(v.x, v.y) - Iso.to_screen(boss.world.x, boss.world.y) - Vector2(0, v.z * 39.2)
					var near := 99.0
					for d in D:
						near = minf(near, d.distance_to(p))
					off = maxf(off, near)
					m += 1
		print("CENSCULP %s the ink: %d places, a drawn dot at most %.1f from each" % [l, m, off])


## THE PICTURE A SPRITE SHOWS (what of it is drawn: over nought); and its drawn dots in the world, every second of them.
func _shown(s: Sprite2D) -> Image:
	var tex: Texture2D = s.texture
	var img: Image
	if tex is AtlasTexture:
		img = tex.atlas.get_image().get_region(Rect2i(tex.region))
	else:
		img = tex.get_image()
	if s.region_enabled:
		img = img.get_region(Rect2i(s.region_rect))
	return img


func _dots(img: Image, s: Sprite2D, off := Vector2.INF) -> PackedVector2Array:
	var out := PackedVector2Array()
	var o: Vector2 = s.offset if off == Vector2.INF else off
	var w := img.get_width()
	for y in range(0, img.get_height(), 2):
		for x in range(0, w, 2):
			if img.get_pixel(x, y).r > 0.002:
				out.append(s.to_global(o + Vector2(w - 1 - x if s.flip_h else x, y)))
	return out


func _in_lane(b: Dictionary, q: Dictionary) -> bool:
	var d: Vector2 = b["at"] - Vector2(q["x"], q["y"])
	var f := Vector2(q["fx"], q["fy"])
	return d.dot(f) > -0.4 and d.dot(f) < float(q["a"]) + 0.4 and absf(d.cross(f)) < float(q["w"]) + 0.45


## HOW FAR HIS PICTURE IS FROM A BUST'S AS IT BREAKS, dots: measured on the two pictures as they are drawn, his with his brush and the ink off it; nought where one lies on the other.
const Anew_ := preload("res://scripts/censor_anew.gd")
var _touched: Array = []
var _between_two := 0
var _next_one := 0
func _gap(b: Dictionary, was: int) -> float:
	var q: Array = Busts.live.pics[("stand%d" if was == Busts.WHOLE else "less%d") % b["i"]]
	var img: Image = Busts.live.sheet.get_image().get_region(Rect2i(q[0], q[1], q[2], q[3]))
	var A := _dots(img, b["node"], -Vector2(q[4], q[5]))
	var box := Rect2(b["node"].to_global(-Vector2(q[4], q[5])), Vector2(q[2], q[3])).grow(120.0)
	var best := 999.0 * 999.0
	for d in _dots(_shown(boss._sprite), boss._sprite):
		if box.has_point(d):
			for e in A:
				best = minf(best, d.distance_squared_to(e))
	if best <= 16.0:
		return sqrt(best)
	var t: float = boss._anim_t
	# (OR IN THE NEXT PICTURE, a thirtieth of a second later: the ring of ink of the great sweep grows by a quarter round from one to the next)
	var soon := 999.0 * 999.0
	boss._anim_t = t + 1.0 / boss.art.fps(boss._list)
	boss._show()
	for d in _dots(_shown(boss._sprite), boss._sprite):
		if box.has_point(d):
			for e in A:
				soon = minf(soon, d.distance_squared_to(e))
	boss._anim_t = t
	boss._show()
	if soon <= 16.0:
		_next_one += 1
		return 0.0
	# (OR BETWEEN TWO PICTURES: his brush goes two tiles from one to the next in the great sweep. Where it is drawn in the one before, in this and in the next, and the way between: its tuft is 16 dots about that)
	var at: Array = []
	for i in [-1.0, 0.0, 1.0]:
		boss._anim_t = maxf(0.0, t + i / boss.art.fps(boss._list))
		at.append(boss.get_parent().to_global(boss.position) + Anew_.brush(boss))
	boss._anim_t = t
	for i in 2:
		for k in 13:
			var d: Vector2 = (at[i] as Vector2).lerp(at[i + 1], k / 12.0)
			for e in A:
				if d.distance_to(e) < 16.0:
					_between_two += 1
					return 0.0
	return sqrt(best)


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
	"hush": [1.0, 1.1, 1.16, 1.22, 1.28, 1.34, 1.4, 1.46, 1.52, 1.6, 1.7, 1.85, 2.0, 2.2],
	"flood": [1.2, 1.4, 1.6, 1.8, 2.0, 2.2, 2.5, 3.0, 4.0, 5.0],
	"steals": [0.1, 0.3, 0.45, 0.55, 0.62, 0.7, 0.8, 0.95, 1.15, 1.4, 1.6, 1.75, 1.9, 1.97, 2.05, 2.2, 2.35, 2.5, 2.7, 3.0, 3.5],
	"plain": [0.1, 0.25, 0.4, 0.55, 0.7, 0.8, 0.87, 0.95, 1.1, 1.5, 2.2],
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
	if i == 2:
		# (`--word=fire`: the word on all three of his moves)
		h.loadout.set_level(20, true)
		for k in 3:
			h.loadout.put(k, "front", M._arg("word") if M._arg("word") != "" else "fire")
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
			# (`--strikes=2.4`: from then on the hero strikes at whichever body is nearest)
			var b = _body_near(9.0) if M._arg("strikes") != "" and t >= float(M._arg("strikes")) else null
			h.auto_attack = b != null and h.world.distance_to(b.world) < 1.5
			h.auto_dir = Vector2.ZERO
			if b != null:
				h._turn((b.world - h.world).normalized())
				if not h.auto_attack:
					_go(b.world - h.world)
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("%s_%02d" % [name, n])
		n += 1
	print("CENSCULP %s: reached %s, broken %s, bodies %s" % [name, boss.h2.hits, Busts.broken, Bodies.counted])


## A COLOSSAL HEAD ROLLED: `--at` counted from the moment he leans on it; `--which=5` to 8: that one; `--turn=1`: the hero runs; `--runs=0,3,...`.
func _a_head_rolls() -> void:
	await _settle()
	if M._arg("hero_at") != "":
		h.world = Vector2(float(M._arg("hero_at").get_slice(",", 0)), float(M._arg("hero_at").get_slice(",", 1)))
		h._place()
	if M._arg("boss_at") != "":
		boss.world = Vector2(float(M._arg("boss_at").get_slice(",", 0)), float(M._arg("boss_at").get_slice(",", 1)))
	await _wait_calm(0.5)
	boss.h2.only_head = int(M._arg("which")) if M._arg("which") != "" else -1
	if not boss.h2._may(boss, 11, h):
		print("CENSCULP WRONG: no head may be rolled now")
		return
	boss.h2.start_act(boss, boss.h2.acts(), 11, h)
	var t := 0.0
	while boss.h2.act != null and int(boss.h2.act["ph"]) == 0 and t < 4.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	print("CENSCULP rolls: he is at it after %.2f s" % t)
	var A: Array = [0.1, 0.33, 0.6, 0.86, 1.0, 1.26, 1.4, 1.5, 1.6, 1.68, 1.9, 2.1, 2.3, 2.5, 2.7, 2.9, 3.1, 3.3, 3.5, 3.7, 4.0, 4.4, 4.9]
	if M._arg("at") != "":
		A = Array(M._arg("at").split(",")).map(func(q): return float(q))
	t = 0.0
	var n := 0
	while n < A.size():
		while t < float(A[n]):
			if boss.h2.act == null and M._arg("then") != "1":
				_calm()
			# (`--dodge=2.3`: from then on he runs out of its way, half a second)
			if M._arg("dodge") != "":
				var D := float(M._arg("dodge"))
				if t >= D and t < D + 0.55 and Busts.live.rolls != null:
					var f: Vector2 = Busts.live.rolls["f"]
					var d: Vector2 = h.world - Busts.live.rolls["at"]
					_go(f.orthogonal() * (1.0 if d.dot(f.orthogonal()) >= 0.0 else -1.0))
				elif t >= D + 0.55:
					h.auto_dir = Vector2.ZERO
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		if M._arg("talk") == "1":
			print("CENSCULP at %.2f zoom %.2f wants %.2f view %s act %s ph %s, he %s, head %s, box %s" % [t, h.look_zoom, h.look_zoom_want, M.get_viewport().get_visible_rect().size, boss.h2.act != null, Busts.live.rolls["ph"] if Busts.live.rolls != null else "-", boss.world, Busts.live.rolls["at"] if Busts.live.rolls != null else "-", boss.h2.eye_box(boss)])
		await _snap("rolls_%02d" % n)
		n += 1
	if M._arg("eyes") == "1":
		# (AND FROM DOWN THERE ITS EYES OPEN: his third act, the hall dark)
		while Busts.live.rolls != null:
			_calm()
			await M.get_tree().process_frame
		var it: Dictionary = Busts.live.list.filter(func(b): return b.has("lies"))[0]
		boss.h2.phase = 3
		boss.h2.light.night = true
		boss.h2.light.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
		boss.h2.light.dark = 1.0
		boss.h2._blind_cd = 0.0
		var from: Vector2 = it["at"]
		var to := Vector2(33.0, 31.5)
		boss.world = from + (to - from).normalized() * 5.6
		h.world = from + (to - from).normalized().rotated(0.55) * 3.4
		h._place()
		await _wait_calm(0.6)
		boss.h2._open(boss, int(it["g"]) - 1, boss.world)
		for k in 8:
			for i in 7:
				await M.get_tree().process_frame
			await _snap("eyes_%02d" % k)
	print("CENSCULP rolls: reached %s, broken %s, rolls %s, lying %s" % [boss.h2.hits, Busts.broken, Busts.live.rolls != null, Busts.live.list.filter(func(b): return b.has("lies")).map(func(b): return [b["key"], b["at"]])])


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
	for k in ["cens_heads", "cens_bodies", "cens_cross", "cens_hush", "cens_out", "cens_flood", "cens_light", "cens_rolls"]:
		great += int(U.get(k, 0))
	var H = boss.h2 if is_instance_valid(boss) else null
	var gap := 0.0
	var was := _clock0
	if H != null:
		# (from the end of one great move to the beginning of the next: what the hero has, on the average and at the most)
		var over := _clock0
		var idle: Array = []
		for q in H.log_:
			if not str(q[1]) in ["cens:stroke", "cens:blind", "cens:paint"]:
				idle.append(maxf(0.0, float(q[0]) - over))
				over = float(q[5]) if q.size() > 5 else float(q[0])
		print("CENSCULP between the end of a great move and the beginning of the next %.1f s on the average, %.1f at most, of %d" % [idle.reduce(func(x, y): return x + y, 0.0) / maxf(1.0, idle.size()), idle.max() if not idle.is_empty() else 0.0, idle.size()])
		for q in H.log_:
			if not str(q[1]) in ["cens:stroke", "cens:take", "cens:blind", "cens:paint"]:
				gap = maxf(gap, float(q[0]) - was)
				was = float(q[0])
		print("CENSCULP HIS ACTS %s" % JSON.stringify(H.log_))
		gap = 0.0
		was = _clock0
		for q in H.blows_:
			gap = maxf(gap, float(q[0]) - was)
			was = float(q[0])
		print("CENSCULP HIS GREAT BLOWS %s" % JSON.stringify(H.blows_))
	_after_the_dark(H)
	if H != null:
		# (how often the light went out and came back, how often bodies stood up: seconds of his clock, that of the fight's first moment)
		print("CENSCULP TALE " + JSON.stringify(H.tale.merged({"from": snappedf(_clock0, 0.1)})))
	print("CENSCULP ACTS " + ", ".join(boss.h2.log_.map(func(q): return "%s %s-%s" % [str(q[1]).trim_prefix("cens:"), q[0], q[5] if q.size() > 5 else "?"])))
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
	# (AND NOBODY HANGS THERE: sent straight at each for a second and a half, he is past it)
	var held := 0
	var sent := 0
	for b in Busts.live.list:
		for k in 4:
			var f := Vector2.from_angle(TAU * k / 4.0 + 0.4)
			var from: Vector2 = b["at"] - f * 1.2
			var beyond: Vector2 = b["at"] + f * 1.3
			if not M._monsters.clear(from.x, from.y, 0.3, false) or not M._monsters.clear(beyond.x, beyond.y, 0.3, false):
				continue
			h.world = from
			h._place()
			sent += 1
			var trace := []
			for i in 45:
				h.auto_dir = Iso.to_screen(f.x, f.y).normalized()
				await M.get_tree().process_frame
				_calm()
				if i % 3 == 0:
					trace.append(h.world.snapped(Vector2(0.01, 0.01)))
			if (h.world - (b["at"] as Vector2)).dot(f) < 0.3:
				held += 1
				print("CENSCULP held before %s (great %s, r %.2f, at %s) going %.1f, he is at %s: %s" % [b["i"], b["great"], b["r"], b["at"], rad_to_deg(f.angle()), h.world, trace])
	h.auto_dir = Vector2.ZERO
	_say(held <= sent * 0.03, "sent straight at them %d times, he hung before one %d times" % [sent, held])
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
	var meets: int = B.along(Vector2(p["x"], p["y"]), Vector2(p["fx"], p["fy"]), float(p["a"]), float(p["w"])).filter(func(w): return not w[1]["great"]).size()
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
	# (a stroke from the wall's foot, as he puts out the light: it runs round the great one that stands before the wall, and breaks what stands in the hall)
	var by_wall: Dictionary = B.list.filter(func(b): return b["g"] == 5)[0]
	var o1 := Vector2(20.7, by_wall["at"].y - 0.3)
	var f1: Vector2 = (B.middle(1) - o1).normalized()
	o1 = B.middle(1) - f1 * 6.8
	var one: Dictionary = boss.h2.bar(boss, o1, f1, 9.0, 0.3, 1.0, true)
	var m1: int = B.along(o1, f1, float(one["a"]), float(one["w"])).filter(func(w): return not w[1]["great"]).size()
	var n1: int = B.standing(1, Busts.LESS).size()
	await _wait_calm(1.0)
	_say(m1 > 0 and n1 - B.standing(1, Busts.LESS).size() >= m1 - 1 and B.along(o1, f1, float(one["a"]), float(one["w"])).all(func(w): return w[1]["great"]), "one from the wall's foot met %d and broke %d" % [m1, n1 - B.standing(1, Busts.LESS).size()])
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


func _dark() -> void:
	await _settle()
	var AI = boss.h2
	if M._arg("hero_at") != "":
		h.world = Vector2(float(M._arg("hero_at").get_slice(",", 0)), float(M._arg("hero_at").get_slice(",", 1)))
		h._place()
	AI.phase = 2
	AI.light.night = false
	AI.light.shafts = [0.0, 0.0, 0.0, 1.0, 1.0]
	Busts.live.rolled = int(M._arg("rolled")) if M._arg("rolled") != "" else 2
	AI.start_act(boss, AI.acts(), 4, h)
	var t := 0.0
	while AI.dark_ < 0.0 and t < 12.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var A: Array = [0.0, 0.1, 0.2, 0.27, 0.33, 0.4, 0.5, 0.65, 0.8, 1.0, 1.2, 1.5, 1.8, 2.1, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0]
	if M._arg("at") != "":
		A = Array(M._arg("at").split(",")).map(func(q): return float(q))
	t = 0.0
	for n in A.size():
		while t < float(A[n]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("dark_%02d" % n)
	_after_the_dark(AI)


## HE FALLS IN THE MIDDLE OF IT (`--what=last`, drawn): in the dark, in the flood, as its wave runs or is told, in the Hush's grey, as he paints the day out, as it comes back (`--when=`). The light goes over then too, it does not
## jump: the mean of the picture from one picture to the next, for so long as his end is.
## (the Hush's black ring goes with him as he falls: 3.5. The rows of faces dropped into the shade before: 10.8)
const NO_JUMP := 4.0
func _last_light() -> void:
	await _settle()
	var AI = boss.h2
	var when: String = M._arg("when")
	AI.phase = 3
	AI.nights = 3
	var by_day: bool = when in ["hush", "dusk"]
	AI.light.night = not by_day
	AI.light.shafts = [1.0, 1.0, 1.0, 1.0, 1.0] if by_day else [0.0, 0.0, 0.0, 0.0, 0.0]
	AI._dawns = -1.0
	if not by_day:
		AI._went_out()
		AI._open(boss, AI._first_eyes(h), h.world)
	await _wait_calm(1.6)
	AI.rest = 0.0
	if when == "dawn":
		AI._dawn(boss)
	elif when != "dark":
		AI.start_act(boss, AI.acts(), {"flood": 8, "wave": 8, "told": 8, "hush": 3, "dusk": 12}[when], h)
	var at: float = {"flood": 3.6, "wave": 1.9, "told": 0.8, "hush": 2.4, "dusk": 9.0, "dawn": 0.75, "dark": 0.5}[when]
	var t := 0.0
	while t < at and not (when == "dusk" and AI.light.half > 0.0):
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_drawn(true)
	for i in 3:
		await RenderingServer.frame_post_draw
	boss.hurt(1e9)
	var was := -1.0
	var most := 0.0
	var most_at := 0.0
	var says := []
	t = 0.0
	while t < 5.0:
		await RenderingServer.frame_post_draw
		var img: Image = M.get_viewport().get_texture().get_image()
		img.convert(Image.FORMAT_L8)
		img.resize(106, 49, Image.INTERPOLATE_BILINEAR)
		var sum := 0.0
		for q in img.get_data():
			sum += q
		var is_: float = sum / (106.0 * 49.0)
		if was >= 0.0 and absf(is_ - was) > most:
			most = absf(is_ - was)
			most_at = t
		was = is_
		if says.size() < int(t / 0.25) + 1:
			says.append("%.0f" % is_)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	_say(boss.dead and most <= NO_JUMP, "he falls, %s: the greatest step of the light from one picture to the next %.1f of 255, %.2f s after; every quarter of a second %s" % [when, most, most_at, " ".join(says)])


## LIGHT AND DARK (`--what=sky`): he paints the day out with two strokes (out_XX), what he does then, and how it comes back (back_XX). `--hero_at=x,y`, `--boss_at=x,y`; `--act=3`: in that act of his; `--long=1`: the long way,
## up over the rows; `--way=1`, `--drips=1`: the other of his two ways, and of the light's; `--bodies=1`: they come too, if it is their time; `--outs=`, `--backs=`: seconds from the moment he begins, and from the moment the light begins to come back.
func _back_and_forth() -> void:
	await _settle()
	var AI = boss.h2
	for who in ["hero_at", "boss_at"]:
		if M._arg(who) != "":
			var at := Vector2(float(M._arg(who).get_slice(",", 0)), float(M._arg(who).get_slice(",", 1)))
			if who == "hero_at":
				h.world = at
				h._place()
			else:
				boss.world = at
	if M._arg("act") != "":
		AI.phase = int(M._arg("act"))
		AI._eyes_due = AI.phase == 3
	AI._long = M._arg("long") == "1"
	# (`--way=1`: from the day's own middle; `--drips=1`: it comes back by itself)
	AI._dusks = int(M._arg("way")) if M._arg("way") != "" else 0
	AI._dawned = int(M._arg("drips")) if M._arg("drips") != "" else 0
	AI._fell = AI.clock + (0.0 if M._arg("bodies") == "1" else 99.0)
	AI._back_at = AI.clock - 30.0
	AI._due = 10.0
	AI.rest = 0.0
	var t := 0.0
	while (AI.act == null or not int(AI.act["i"]) in [4, 12]) and t < 20.0:
		if AI.act == null:
			AI.rest = minf(AI.rest, 0.2)
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	var A: Array = [0.0, 0.2, 0.35, 0.45, 0.52, 0.58, 0.64, 0.72, 0.8, 0.9, 1.0, 1.15, 1.25, 1.33, 1.4, 1.48, 1.56, 1.65, 1.8, 2.0, 2.3, 2.6, 3.0, 3.5, 4.0, 4.5, 5.0, 5.5, 6.0, 6.5, 7.0, 7.5]
	if M._arg("outs") != "":
		A = Array(M._arg("outs").split(",")).map(func(q): return float(q))
	t = 0.0
	for n in A.size():
		while t < float(A[n]) and AI._dawns < 0.0:
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		if AI._dawns >= 0.0:
			break
		await _snap("out_%02d" % n)
	while AI._dawns < 0.0 and t < 40.0:
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	A = [0.05, 0.12, 0.2, 0.28, 0.36, 0.44, 0.5, 0.56, 0.62, 0.7, 0.8, 0.9, 1.0, 1.15, 1.3, 1.5, 1.8, 2.2, 2.8, 3.5]
	if M._arg("backs") != "":
		A = Array(M._arg("backs").split(",")).map(func(q): return float(q))
	t = AI._dawns
	for n in A.size():
		while t < float(A[n]):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		await _snap("back_%02d" % n)
	print("CENSCULP the light: %s; his moves %s" % [JSON.stringify(AI.tale), ", ".join(AI.log_.map(func(q): return "%s %s-%s" % [str(q[1]).trim_prefix("cens:"), q[0], q[5] if q.size() > 5 else "?"]))])


## How long after it went dark his next great move began.
func _after_the_dark(H) -> void:
	if H == null or H.get("dark_") == null or float(H.dark_) < 0.0:
		return
	var N: Array = H.log_.filter(func(q): return float(q[0]) >= float(H.dark_) - 0.06 and not str(q[1]) in ["cens:light", "cens:stroke", "cens:blind", "cens:paint"])
	print("CENSCULP THE LIGHT OUT at %.1f s; his next great move %s" % [H.dark_, "never came" if N.is_empty() else "(%s) begins %.1f s later, %.1f tiles off the hero" % [N[0][1], maxf(0.0, float(N[0][0]) - float(H.dark_)), N[0][4]]])


func _homeward() -> void:
	await _settle()
	var AI = boss.h2
	var n := 0
	var up := 0
	var long: Array = []
	var by_him := 0
	for i in 5:
		var wall := Vector2(20.7, Light.shaft_y(i, 20.7, AI.sun(boss)))
		for j in 300:
			var at: Vector2 = MID + Vector2.from_angle(TAU * float(j) * 0.618) * 10.0 * sqrt((j + 0.5) / 300.0)
			if not h._clear(at.x, at.y) or at.distance_to(wall) <= 2.5:
				continue
			var L: Array = AI._homeward(boss, at, wall)
			n += 1
			up += int(Sculp.upright(L[1], Sculp.UPRIGHT - 0.5))
			long.append(float(L[2]))
			var u: float = (at - (L[0] as Vector2)).dot(L[1])
			by_him += int(u > 0.0 and u < float(L[2]) and absf((at - (L[0] as Vector2)).cross(L[1])) < 0.1)
	long.sort()
	_say(up == 0, "of %d strokes %d run straight up or down the picture" % [n, up])
	_say(by_him == n, "%d of them go through where the hero will be" % by_him)
	print("CENSCULP homeward: how long, the shortest %.1f tiles, a tenth under %.1f, half under %.1f, the longest %.1f" % [long[0], long[long.size() / 10], long[long.size() / 2], long[-1]])


## FROM WHERE CAN HE ROLL A HEAD AT THE HERO (`--what=tips`): the hero at places all over the hall, each of the four gone in turn, and two of them; how often none has a way, and what was in it.
func _where_from() -> void:
	await _settle()
	var AI = boss.h2
	var G: Array = Busts.live.list.filter(func(b): return b["great"])
	var sets: Array = [[0], [1], [2], [3], [0, 1], [0, 2], [1, 3], [2, 3]]
	for gone in sets:
		for k in 4:
			G[k]["is"] = Busts.BROKE if k in gone else Busts.WHOLE
		var none := 0
		var n := 0
		var why := {"near": 0, "way": 0, "room": 0, "blocked": 0}
		for i in 300:
			var a := TAU * float(i) * 0.618
			var at: Vector2 = MID + Vector2.from_angle(a) * 9.4 * sqrt((i + 0.5) / 300.0)
			if not h._clear(at.x, at.y):
				continue
			h.world = at
			n += 1
			if not AI._tip_from(boss, h).is_empty():
				continue
			none += 1
			for b in G:
				if int(b["is"]) != Busts.WHOLE:
					continue
				var to: Vector2 = at - b["at"]
				var d := to.length()
				if d < float(Sculp.TIP["near"]):
					why["near"] += 1
				elif float(Busts.live.way_of(b, to / d)[1]) > 9.0:
					why["way"] += 1
				elif AI._leans_at(boss, b, to / d) == Vector2.INF:
					why["room"] += 1
				else:
					why["blocked"] += 1
		print("CENSCULP tips: %s gone: from %d of %d places none can be rolled at the hero; the heads left there: %s" % [gone.map(func(k): return G[k]["g"]), none, n, why])
	for b in G:
		b["is"] = Busts.WHOLE


func _risen() -> void:
	await _settle()
	var AI = boss.h2
	for i in AI.acts().size():
		for at in [0.5, 1.7]:
			var id: String = AI.acts()[i]["id"]
			AI.phase = 2 if i in [4, 5, 6, 7, 8, 10] else 1
			if i == 4:
				AI.light.night = false
				AI.light.shafts = [1.0, 1.0, 1.0, 1.0, 1.0]
			boss.world = Vector2(31.0, 33.0)
			h.world = Vector2(33.6, 33.2)
			h._place()
			h.life = h.max_life
			AI.rest = 0.0
			AI.start_act(boss, AI.acts(), i, h)
			var t := 0.0
			while t < at:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
			var was = AI.act
			h.unhurt = false
			h._invuln = 0.0
			h.life = 0.0
			h._fall()
			for k in 8:
				await M.get_tree().process_frame
			# (as ad_revive.gd _revive and _push have it)
			h.revive(2.0)
			boss.break_off()
			await M.get_tree().process_frame
			var off: bool = AI.act == null or not is_same(AI.act, was)
			h.unhurt = true
			var next := ""
			var gone := 0.0
			t = 0.0
			while t < 7.0:
				await M.get_tree().process_frame
				t += M.get_process_delta_time()
				if AI.hid or not boss._sprite.visible:
					gone += M.get_process_delta_time()
				if next == "" and t > 0.1 and AI.act != null and not is_same(AI.act, was):
					next = "%s after %.1f s" % [AI.acts()[AI.act["i"]]["id"], t]
			_say(off and next != "" and h.alive and gone < 4.5, "%s broken off at %.1f s: %s; he goes on: %s; not to be seen %.1f s of 7" % [id, at, off, next, gone])
	# (AND IN THE DARK: he falls as it has just gone out, in the flood, while he who fights him is gone, among the bodies; he is raised, the light comes back when it is time, and goes out again)
	for i in [12, 8, 5, 10]:
		boss.break_off()
		AI.phase = 2
		AI._long = false
		boss.world = Vector2(31.0, 33.0)
		h.world = Vector2(34.6, 33.2)
		h._place()
		h.life = h.max_life
		if i == 12:
			AI.light.night = false
			AI.light.shafts = [1.0, 1.0, 1.0, 1.0, 1.0]
		else:
			AI.light.night = true
			AI.light.shafts = [0.0, 0.0, 0.0, 0.0, 0.0]
			AI.light.dark = 1.0
			AI._dawns = -1.0
			AI._went_out()
			AI._open(boss, AI._first_eyes(h), h.world)
		AI.rest = 0.0
		AI.start_act(boss, AI.acts(), i, h)
		var t := 0.0
		while t < (2.0 if i in [12, 8] else 1.2):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
		var dark: bool = AI.light.night
		h.unhurt = false
		h._invuln = 0.0
		h.life = 0.0
		h._fall()
		for k in 8:
			await M.get_tree().process_frame
		h.revive(2.0)
		boss.break_off()
		h.unhurt = true
		var backs: int = AI.tale["back"].size()
		var outs: int = AI.tale["out"].size()
		var stands := 0.0
		t = 0.0
		while t < 34.0 and (AI.tale["back"].size() == backs or AI.tale["out"].size() == outs):
			await M.get_tree().process_frame
			t += M.get_process_delta_time()
			stands = 0.0 if AI.act != null else stands + M.get_process_delta_time()
			if stands > 4.0:
				break
		_say(dark and h.alive and stands < 4.0 and AI.tale["back"].size() > backs and AI.tale["out"].size() > outs, "in the dark, %s: fallen and raised; the light came back and went out again within %.1f s, he fought on" % [AI.acts()[i]["id"], t])
	await _wait_calm(6.0)
	_say(h.loadout.struck == null and not h.has_meta("dulled"), "the hero's word is at home, the weapon bright")
	print("CENSCULP risen done: %d wrong" % _wrong)


# --- THE FIGHT AS IT IS, AND FOR THE FILMS (`--barefilm=1`): his true life, the hero's own blows, nothing staged; it ends when one of them is down ---

## (THE SAME FIGHT DRAWN AND NOT DRAWN: a film's pictures are kept as each is drawn, beside the run; awaited in it, as check_censor_anew.gd does, everything the hero did came a frame later than in a run that is not
## drawn, and a seed chosen there was another fight in the film)
## (and thrown anew every frame of the fight, out of `--seed` and its number: which of the hero's and the boss's cries is heard hangs on the machine's own clock, monsters.gd voice, and each takes from the same dice)
var _dice := -1
var _clock0 := 0.0
var _at_was := Vector2.INF
var _idled := 0.0
var _stood_still := 0.0
## Dice of their own for each who has a say in the fight: thrown anew right before it is his turn, whatever flickered in the hall before him in this frame (some of that goes by the program's clock, not the fight's).
class Dice:
	extends Node
	var of
	var no := 0
	func _process(_dt: float) -> void:
		if of._dice >= 0:
			seed(hash("%s %d %d" % [of.M._arg("seed"), of._dice, no]))


var _dices: Array = []
func _own_dice() -> void:
	for d in _dices:
		if is_instance_valid(d):
			d.queue_free()
	_dices = []
	var n := 0
	Sculp.film_dice = func(): seed(hash("%s %d his" % [M._arg("seed"), _dice]))
	# (and in the entrance whoever plays it: the row falls by their dice)
	var scene: Array = M.find_children("*", "Node", true, false).filter(func(q): return q.get_script() != null and (q.get_script().resource_path.contains("boss_cine") or (q.get_script().resource_path == "" and boss.cine.is_ancestor_of(q)) or q.get_script() == Cine.Scene)) if boss.cine != null else []
	for who in [h, M._monsters, Busts.live if Busts.here() else null, M.get("fx"), M._monsters.perils] + scene:
		n += 1
		if who == null or not who is Node or who.get_parent() == null:
			continue
		var d := Dice.new()
		d.of = self
		d.no = n
		d.process_priority = who.process_priority
		who.get_parent().add_child(d)
		who.get_parent().move_child(d, who.get_index())
		_dices.append(d)


## The dice, and one time for all their clocks (a hair's breadth between two, and what is due in exactly three tenths of a second falls a frame later); and for the day in his hall, whose shafts he strikes at.
func _aligned(at: float) -> void:
	_own_dice()
	if h.fx != null:
		h.fx.film_step = 1.0 / 30.0
	for q in [[boss.h2, "clock"], [Busts.live if Busts.here() else null, "clock"], [M.get("sfx"), "_clock"], [M._monsters.perils, "_clock"], [h, "_clock"]]:
		if q[0] != null and q[0].get(q[1]) != null:
			q[0].set(q[1], at)
	# (his clock moved on, and with it when he was last struck: else he would take whoever comes in for one who has kept off for a minute)
	if boss.h2 != null and boss.h2.get("_near_hit") != null:
		boss.h2._near_hit = at
	var H = M.get("prison_anew")
	if H != null and is_instance_valid(H) and H.get("_t") != null:
		if M._arg("trail") == "1":
			print("CENSFIGHT the hall's clock %.3f" % H._t)
		for t in [1.6, 10.6]:
			if absf(H._t - t) < 0.6:
				H._t = t


func _frame() -> void:
	await M.get_tree().process_frame
	if _dice >= 0:
		if M._arg("trail") == "1":
			# (what the dice would show next: whether as many were thrown in the frame before)
			print("DICE %d %d" % [_dice, randi() % 100000])
		_dice += 1
		M._monsters.film_clock = 1000.0 + _dice / 30.0
		seed(hash("%s %d" % [M._arg("seed"), _dice]))


## (and no word over the hero either: "Hushed", act1.gd word)
const A1 := preload("res://scripts/act1/act1.gd")
## (hidden as it is put there: looked for once a frame it still stood there for its first picture)
var _hides := false
func _bare() -> void:
	super()
	# (nor the light that takes the hero home, once he is down)
	if M.home_way != null and is_instance_valid(M.home_way):
		M.home_way.set_process(false)
	if not _hides:
		_hides = true
		M._monsters.stands.child_entered_tree.connect(func(q) -> void:
			if q is A1.Chained.Word:
				q.visible = false)


func _keep() -> void:
	_shot += 1
	if _shot >= 0:
		M.get_viewport().get_texture().get_image().save_jpg("%s/f_%05d.jpg" % [M._arg("frames"), _shot], 0.95)


func _fight() -> void:
	var bare: bool = M._arg("barefilm") == "1"
	if bare:
		M.get_tree().process_frame.connect(_bare)
	h.unhurt = true
	h.world = Vector2(22.6, 43.0) if M._arg("bossintros") == "1" else M._spot_near(boss.world, 8.2, boss.world)
	h._place()
	# (the floor cleared, as check_boss_intro.gd has it: nobody comes in behind him)
	for o in M._monsters.list.duplicate():
		if is_instance_valid(o) and not o.boss:
			M._monsters.take_off(o)
	M.loot.derive()
	_taught()
	var ears = null
	if M._arg("soundlog") != "":
		ears = preload("res://scripts/sfx_log.gd").put_on(M, func(): return _shot)
		ears.boss = boss
	if M._arg("frames") != "":
		for i in 60:
			h.talents.append("(film %d)" % i)
	# (`--words=power,power,swift`: a word in the front of each of his three moves, as the measured hands have; "-": none)
	if M._arg("words") != "":
		var W: PackedStringArray = M._arg("words").split(",")
		for i in W.size():
			if W[i] != "-":
				print("CENSFIGHT his word set: %d '%s'" % [i, h.loadout.put(i, "front", W[i])])
	if bare:
		# (no blow of his in gold: what his rare ones do more is given to all of them, so that he strikes as hard as ever)
		h.stats["dmg_pct"] = (100.0 + h.stats["dmg_pct"]) * (1.0 + h.stats["crit_chance"] / 100.0 * h.stats["crit_mult"] / 100.0) - 100.0
	# (`--strength=power`: he strikes as hard as with that word in his moves, as the measured hands have one there; its look, gold round every blow, is left out)
	if M._arg("strength") != "":
		var d0: float = h.loadout.r(0)["dmg_mult"]
		h.loadout.put(0, "front", M._arg("strength"))
		var k: float = float(h.loadout.r(0)["dmg_mult"]) / maxf(0.01, d0)
		# (`--harder=1.2`: and so much more, for the whirl the measured hands spin all the time and he does not: so he brings him down in about their time)
		if M._arg("harder") != "":
			k *= float(M._arg("harder"))
		h.loadout.take(0, "front", 0)
		h.stats["dmg_pct"] = (100.0 + h.stats["dmg_pct"]) * k - 100.0
		print("CENSFIGHT he strikes %.2f as hard, as with the word %s; in his hand: %s" % [k, M._arg("strength"), h.loadout.fronts(0)])
	# (`--tapword=fire`: and on his tap this word, to be seen, and to be stolen)
	if M._arg("tapword") != "":
		print("CENSFIGHT on his tap: '%s'; his moves have %s" % [h.loadout.put(0, "front", M._arg("tapword")), h.loadout.front])
	# (`--late=4`: so many frames later, to see whether it is the same fight all the same)
	for i in (int(M._arg("late")) if M._arg("late") != "" else 0):
		await M.get_tree().process_frame
	print("CENSFIGHT WALKS IN %d" % Engine.get_process_frames())
	_walked_in = Engine.get_process_frames()
	if M._arg("frames") != "":
		# (the first of them the picture after this one)
		_shot = -2
		RenderingServer.frame_post_draw.connect(_keep)
	var w := 0.0
	while w < 24.0 and (boss.waits or boss.cine != null):
		h.unhurt = true
		if boss.cine == null or boss.cine.waiting:
			super._go(boss.world - h.world)
		elif _dice < 0:
			# (the scene has begun: the marble that lies about after it is thrown by the seed's dice too)
			_dice = 0
			_aligned(64.0)
		await _frame()
		w += M.get_process_delta_time()
	h.auto_dir = Vector2.ZERO
	h.life = h.max_life
	h.barrier = h.max_barrier
	M.loot.potions = int(M._arg("flasks")) if M._arg("flasks") != "" else M.loot.POTIONS
	h.unhurt = false
	M._monsters.used = {}
	# (his sheets come in as fast as the machine reads them, so the scene before is some frames longer or shorter each time: from here on the dice are the seed's own, and the fight is the same one every time)
	_dice = 10000
	_aligned(128.0)
	h.blow_log = []
	boss.h2._elbow = 128.0
	boss.h2._back_at = 128.0
	boss.h2._fell = 128.0
	_clock0 = boss.h2.clock
	if M._arg("trail") == "1":
		print("TRAIL 0 what lies about: %s" % [Busts.live.lying.map(func(p): return "%s %.6f %.6f" % [p["key"], p["at"].x, p["at"].y])])
	for b in (Busts.live.list if Busts.here() else []):
		_was_is[b["i"]] = int(b["is"])
	_was_by = Busts.live.broken.duplicate() if Busts.here() else {}
	var secs := float(M._arg("secs")) if M._arg("secs") != "" else 130.0
	print("CENSFIGHT FROM %d: his life %d, the hero's %d and %d; his blows %.1f to %.1f (the portal's hero: level %d, no blow over %.2f of him)" % [Engine.get_process_frames(), boss.life, h.life, h.max_barrier, boss.dmg_min, boss.dmg_max, M.PortalRun.as_level, M.PortalRun.most])
	var t := 0.0
	var flasks := 0
	var said := 0
	# (with his barrier, that takes a blow first)
	var last_life: float = h.life + h.barrier
	var worst := 0.0
	var blows := 0
	var away := 0.0
	var opened := 0.0
	while t < secs and is_instance_valid(boss) and not boss.dead:
		await _frame()
		t += M.get_process_delta_time()
		if M._arg("trail") == "1":
			# (to find where two runs of one seed part: tools/censor_film.sh)
			print("TRAIL %d %s %s %s %.3f %.2f %.3f %d %s | %.7f %.7f %s %.6f %.6f" % [_dice, h.world, boss.world, boss.h2.acts()[boss.h2.act["i"]]["id"] if boss.h2.act != null else "-", boss.h2.rest, h.life + h.barrier, boss.h2.clock - _clock0, boss.life, h.face, boss.world.x, boss.world.y, M.prison_anew._sun_now if M.get("prison_anew") != null else "", M.prison_anew._t if M.get("prison_anew") != null else 0.0, boss._anim_t])
		_passes(t)
		if not boss.h2.hid and int(t * 30.0) % 5 == 0:
			_apart.append(h.world.distance_to(boss.world))
			_from_mid.append(h.world.distance_to(MID))
		if boss.h2.act != null and str(boss.h2.acts()[boss.h2.act["i"]]["id"]) == "cens:bodies" and _bodies_at.x > 98.0:
			_bodies_at = boss.world
			_bodies_hero = h.world
		if boss.h2.hid:
			away += M.get_process_delta_time()
		elif boss.h2.act != null and str(boss.h2.acts()[boss.h2.act["i"]]["id"]) == "cens:blind":
			opened += M.get_process_delta_time()
		if h.life + h.barrier < last_life - 0.02 * h.max_life:
			worst = maxf(worst, (last_life - h.life - h.barrier) / (h.max_life + h.max_barrier))
			blows += 1
			print("CENSFIGHT   %.1f s: the hero struck, %d%% of all he has; %d of %d left, his barrier %d; by %s" % [t, roundi(100.0 * (last_life - h.life - h.barrier) / (h.max_life + h.max_barrier)), h.life, h.max_life, h.barrier, ("his" if h.blow_log[-1].get("by") == boss or h.blow_log[-1].get("by") == null else "ANOTHER MONSTER'S") if not h.blow_log.is_empty() else "?"])
		last_life = h.life + h.barrier
		if floori(t / 5.0) != said:
			said = floori(t / 5.0)
			print("CENSFIGHT   %d s: his life %d%%, the hero's %d%%, %.1f tiles apart, he %s; %d whole" % [roundi(t), roundi(100.0 * boss.life / boss.max_life), roundi(100.0 * h.life / h.max_life), h.world.distance_to(boss.world), boss._list, Busts.live.standing(-1, Busts.WHOLE).size()])
		if h.life < h.max_life * 0.35 and M.loot.potions > 0 and h.alive:
			M.loot.drink()
			flasks += 1
			print("CENSFIGHT   %.1f s: he drinks" % t)
		if not h.alive:
			print("CENSFIGHT   he fell at %.1f s" % t)
			break
		if M._arg("bodylog") == "1" and int(t * 30.0) % 10 == 0:
			for b in M._monsters.list:
				if is_instance_valid(b) and b.h2 != null and b.h2.get_script() == Bodies:
					print("BODY %.1f %d %s %.2f at %s state %s dead %s root %.1f r %.2f" % [t, b.get_instance_id() % 100000, b.h2.is_now, b.h2.at_t, b.world.snapped(Vector2(0.01, 0.01)), b.state, b.dead, b.root_t if b.get("root_t") != null else -1.0, b.r])
		_why = 0
		_playing(M._arg("far") == "1")
		if M._arg("talk") == "1" and int(t * 30.0) % 6 == 0:
			print("WHY %.1f %d at %s he at %s (%s, breath %.1f) his %d; act %s d %.1f hot %s atk %s dir %s root %.1f hid %s state %s" % [t, _why, h.world.snapped(Vector2(0.1, 0.1)), boss.world.snapped(Vector2(0.1, 0.1)), boss.h2.mode, boss.h2._breath, boss.life, boss.h2.acts()[boss.h2.act["i"]]["id"] if boss.h2.act != null else "-", h.world.distance_to(boss.world), _hot(h.world, 0.4), h.auto_attack, h.auto_dir.snapped(Vector2(0.1, 0.1)), h.root_t, boss.h2.hid, boss.state])
		_seen(t)
		# (and he does not stand there: longer than a second and a half in one place without a blow)
		if h.world.distance_to(_at_was) > 0.3 or h.auto_attack or h.root_t > 0.0:
			_at_was = h.world
			_idled = 0.0
		else:
			_idled += M.get_process_delta_time()
			if _idled > 1.5:
				_stood_still += M.get_process_delta_time()
				if _idled < 1.5 + 0.04:
					print("CENSFIGHT   %.1f s: he stands there at %s, why %d, %s" % [t, h.world.snapped(Vector2(0.1, 0.1)), _why, str(boss.h2.acts()[boss.h2.act["i"]]["id"]) if boss.h2.act != null else "-"])
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	print("CENSFIGHT BOTH IN THE PICTURE: %.1f s of %.1f not (hero or he cut or out)" % [_unseen, t])
	print("CENSFIGHT REACHED %s; the hero stood about %.1f s" % [JSON.stringify(boss.h2.hits), _stood_still])
	# (for the choice of a fight to film: whether its great moments are in the open)
	var edge := _from_mid.filter(func(d): return d > 6.5).size()
	print("CENSFIGHT WHERE: %d of 100 of it more than 6.5 tiles off the middle; the bodies stood up %.1f and %.1f tiles off it, he and the hero" % [100 * edge / maxi(1, _from_mid.size()), _bodies_at.distance_to(MID), _bodies_hero.distance_to(MID)])
	_apart.sort()
	if not _apart.is_empty():
		print("CENSFIGHT APART: half the time more than %.1f tiles, a quarter of it less than %.1f, a tenth less than %.1f" % [_apart[_apart.size() / 2], _apart[_apart.size() / 4], _apart[_apart.size() / 10]])
	print("CENSFIGHT %d of his strokes and rides fell; %d busts left standing in them; %d of them ran straight up or down the picture" % [_fallen, _in_them, _pillars])
	print("CENSFIGHT %d lanes of heads told; along %d of them no head came" % [_lanes_told, _lanes_empty])
	if not _touched.is_empty():
		_touched.sort()
		print("CENSFIGHT %d busts broken by his brush, its ink or a stroke: in %d of them nothing of his lay on it (at most %.0f dots off); %d of them met between two pictures, %d in the next one" % [_touched.size(), _touched.filter(func(g): return g > 4.0).size(), _touched[-1], _between_two, _next_one])
	print("CENSFIGHT HE IS SEEN, whole and on his feet, %.0f of 100 of it; gone %.1f s, blind %.1f s" % [100.0 * (t - away) / t, away, opened])
	print("CENSSOUNDS " + JSON.stringify(boss.h2.get("heard") if boss.h2 != null else []))
	print("CENSFIGHT %.1f s: %s; his life %d%% left, the hero's %d%%; struck %d times, the worst blow %d%%; flasks %d; he %.1f tiles off the middle, at %s, his last %s" % [t, "HE IS DEAD" if boss.dead else "time", roundi(100.0 * maxf(0.0, boss.life) / boss.max_life), roundi(100.0 * h.life / h.max_life), blows, roundi(100.0 * worst), flasks, boss.world.distance_to(MID), boss.world.snapped(Vector2(0.1, 0.1)), boss.h2.log_.slice(-3).map(func(q): return "%s %s" % [q[1], q[0]])])
	var u := 0.0
	var said_home := ""
	var fell: Vector2 = boss.world
	while u < (6.6 if bare else 7.0):
		for d in M.loot._drops:
			if d.get("node") != null and is_instance_valid(d["node"]):
				d["node"].visible = false
		var off: Vector2 = h.world - fell
		_go((Vector2(1, -1) if off.x - off.y >= 0.0 else Vector2(-1, 1)) + off.normalized() * 0.4 if absf(off.x - off.y) < 3.6 and u < 1.2 else Vector2.ZERO)
		if h.auto_dir == Vector2.ZERO and is_instance_valid(boss):
			h._turn((boss.world - h.world).normalized())
		await _frame()
		u += M.get_process_delta_time()
		# (when the light that takes him home begins to come: way_waits)
		if not bare and M.home_way != null and M.home_way.state != said_home:
			said_home = M.home_way.state
			print("CENSFIGHT %.1f s after his fall the way home: '%s'" % [u, said_home])
	if RenderingServer.frame_post_draw.is_connected(_keep):
		RenderingServer.frame_post_draw.disconnect(_keep)
	await _snap("end")
	# (this check's own dice let go of: left in his script, they are freed twice as the program closes, and it aborts)
	Sculp.film_dice = Callable()
	if ears != null:
		ears.write(M._arg("soundlog"))
		print("CENSFIGHT SOUNDS %d written, %s asked for and not heard" % [ears.log.size(), ears.unheard])


## (NO STROKE OF HIS LIES THROUGH A BUST THAT STANDS: looked at a quarter of a second after each has fallen)
var _apart: Array = []
var _from_mid: Array = []
var _bodies_at := Vector2(99, 99)
var _bodies_hero := Vector2(99, 99)
var _lanes_told := 0
var _lanes_empty := 0
var _fallen := 0
var _pillars := 0
var _in_them := 0
var _walked_in := 0
var _was_is := {}
var _was_by := {}
func _passes(t: float) -> void:
	# (and each as it breaks: when, in which picture of the film, whose blow)
	var by: Dictionary = Busts.live.broken
	for b in Busts.live.list:
		if int(_was_is.get(b["i"], Busts.WHOLE)) != int(b["is"]):
			var whose: Array = by.keys().filter(func(k): return int(by[k]) != int(_was_by.get(k, 0)))
			print("CENSFIGHT   %.1f s: picture %d: bust %d of group %d %s, %s, under %s" % [t, Engine.get_process_frames() - _walked_in - 1, b["i"], b["g"], "BROKEN" if int(b["is"]) == Busts.BROKE else "its head gone", whose, str(boss.h2.acts()[boss.h2.act["i"]]["id"]) if boss.h2.act != null else "-"])
			# (his brush or its ink has done it, not a head and not a stroke that runs over the floor there: do the two pictures touch?)
			if M._arg("fast") == "1" and int(b["is"]) == Busts.BROKE and not whose.is_empty() and str(whose[0]).begins_with("cens:"):
				var floor_: bool = M._monsters.perils.list.any(func(q): return (q.get("a1") == "cens:stroke" or q.get("a1") == "sculp:ride") and q.get("src") == boss and float(q["t"]) > -0.1 and float(q["t"]) < 2.5 and _in_lane(b, q))
				var g: float = 0.0 if floor_ else _gap(b, int(_was_is.get(b["i"], Busts.WHOLE)))
				_touched.append(g)
				if g > 4.0:
					print("CENSFIGHT   %.1f s: BROKEN WITH NOTHING ON IT: bust %d of group %d, %s, his picture %.0f dots from it" % [t, b["i"], b["g"], whose[0], g])
			_was_is[b["i"]] = int(b["is"])
	_was_by = by.duplicate()
	# (A LANE THAT IS TOLD AND NO HEAD COMES ALONG IT: a sign without a blow)
	for q in M._monsters.perils.list:
		if str(q.get("a1", "")) == "sculp:lane" and not q.has("told_") and float(q["t"]) > 0.25 and float(q["dur"]) > 0.0:
			q["told_"] = true
			_lanes_told += 1
			if float(q.get("front", 0.0)) <= 0.0:
				# (what was told beyond a head that is done goes with it: so none lies here still)
				_lanes_empty += 1
				var A = boss.h2.act
				var i: int = A["roll"]["lanes"].find(q) if A != null and A.has("roll") and A["roll"].has("lanes") else -1
				print("CENSFIGHT   %.1f s: NO HEAD CAME along the lane from (%.1f, %.1f), %s" % [t, q["x"], q["y"], "?" if i < 0 else ("a piece that lay" if A["roll"].has("bits") else "bust %d, %s" % [A["roll"]["who"][i]["i"], A["roll"]["who"][i]["is"]])])
	for q in M._monsters.perils.list:
		var ride: bool = str(q.get("a1", "")) == "sculp:ride"
		if not (ride or q.get("a1") == "cens:stroke") or q.has("calm") or q.has("looked") or q.get("src") != boss:
			continue
		if (float(q["t"]) < 0.25) if not ride else (not q.has("over") or float(q["t"]) < float(q["over"]) + 0.2):
			continue
		q["looked"] = true
		_fallen += 1
		if Sculp.upright(Vector2(q["fx"], q["fy"]), Sculp.PILLAR - 0.5):
			_pillars += 1
			print("CENSFIGHT   %.1f s: STRAIGHT UP OR DOWN THE PICTURE: %s, %.1f tiles long" % [t, q.get("mv", q["a1"]), q["a"]])
		for w in Busts.live.along(Vector2(q["x"], q["y"]), Vector2(q["fx"], q["fy"]), float(q["a"]), float(q["w"])):
			if not w[1]["great"]:
				_in_them += 1
				print("CENSFIGHT   %.1f s: PASSED OVER bust %d of group %d (%s), %s" % [t, w[1]["i"], w[1]["g"], w[1]["is"], q.get("mv", q["a1"])])


## Round what stands in his way.
func _go(way: Vector2) -> void:
	if Busts.here() and way.length() > 0.01:
		var to: Vector2 = h.world + (way if way.length() > 1.1 else way.normalized() * 1.1)
		way = Busts.live.way_round(h.world, to, 0.36) - h.world
	super(way)


## HE IS NO MACHINE: of what is told he minds most, not all (from far more of it; with little life left everything).
func _minds(q: Dictionary) -> bool:
	if not q.has("mind"):
		q["mind"] = randf() < (0.6 if M._arg("far") == "1" else 0.66)
	return q["mind"] or h.life < h.max_life * 0.45


## Whether he is struck at `p` within `soon` seconds, as he sees it: a stroke that is told; a head's lane till the head is by, the lane he rides till he is by; `lying`: ink that lies there too.
func _hot(p: Vector2, soon: float, lying := true) -> bool:
	# (his brush, all the way round before him, as the heads go)
	var A = boss.h2.act
	if A != null and boss.state == "act" and A.has("roll") and int(A["ph"]) == 1 and A["roll"].has("f") and float(A["s"]) < 1.06 and float(A["s"]) > 1.0 - maxf(soon, 0.1) and _minds(A):
		var on: Vector2 = p - boss.world
		if on.length() < 3.5 and absf((A["roll"]["f"] as Vector2).angle_to(on)) < 1.8:
			return true
	for q in M._monsters.perils.list:
		var a1 := str(q.get("a1", ""))
		if a1 == "sculp:rolls":
			# (a colossal head: out of its way while there is time)
			var g := Vector2(q["fx"], q["fy"])
			var d: Vector2 = p - Vector2(q["x"], q["y"])
			if absf(d.cross(g)) < float(q["w"]) + 0.4 and d.dot(g) > float(q.get("front", 0.0)) - 0.6 and d.dot(g) < float(q["a"]) and _minds(q) and Sculp.comes(d.dot(g)) - float(q["t"]) < maxf(soon, 0.1) + 0.35:
				return true
			continue
		if not a1 in ["sculp:lane", "sculp:ride", "cens:stroke"]:
			continue
		var o := Vector2(q["x"], q["y"])
		var f := Vector2(q["fx"], q["fy"])
		var u := (p - o).dot(f)
		var half: float = 0.72 if a1 == "sculp:lane" else float(q["w"]) + 0.38
		if u < -0.7 or u > float(q["a"]) + 0.5 or absf((p - o).cross(f)) > half:
			continue
		var t: float = q["t"]
		if a1 == "cens:stroke" and t >= 0.0:
			if lying and t > 0.3 and t < float(q["dur"]) - 0.6 and not q.has("soak"):
				return true
			continue
		if not _minds(q):
			continue
		if t < 0.0:
			if t > -maxf(soon, 0.1):
				return true
		elif a1 == "sculp:lane":
			if float(q.get("front", 0.0)) < u + 0.4 and t < 1.6:
				return true
		elif not q.has("over") and float(q["front"]) < u + 0.6:
			return true
	return false


## The same, but for the ink that lies already: he does not stay in it, but goes through it if he must.
func _struck_soon(p: Vector2, soon: float) -> bool:
	return _hot(p, soon, false)


## The nearest place out of what strikes, as he sees it; `at`: whom he would rather be near, so far off.
func _out_of_it(p: Vector2, at: Vector2, off: float) -> Vector2:
	var best := Vector2.ZERO
	var cost := INF
	# (from what comes from far off he goes the shortest way out, wherever that leads him)
	var dear: float = 0.4 if p.distance_to(at) < 4.0 else 0.04
	for i in 20:
		var w := Vector2.from_angle(i * TAU / 20.0)
		for k in range(1, 10):
			var q := p + w * 0.3 * k
			if not M._monsters.clear(q.x, q.y, 0.3, false):
				break
			if not _hot(q, 0.8):
				var c := 0.32 * k + dear * absf(q.distance_to(at) - off) + 0.05 * q.distance_to(MID)
				if c < cost:
					cost = c
					best = w
				break
	return best


## At the last moment he rolls out of it: the head that comes, the lane he rides, his stroke; not again for `gap` seconds.
func _rolls(gap: float) -> bool:
	if _rolled > 0.0 or not h.alive or h.root_t > 0.0:
		return false
	var p: Vector2 = h.world
	for q in M._monsters.perils.list:
		var a1 := str(q.get("a1", ""))
		if not a1 in ["sculp:lane", "sculp:ride", "cens:stroke", "sculp:rolls"] or q.has("calm") or (a1 != "sculp:rolls" and not _minds(q)):
			continue
		var o := Vector2(q["x"], q["y"])
		var f := Vector2(q["fx"], q["fy"])
		var u := (p - o).dot(f)
		var v := (p - o).cross(f)
		var half: float = 0.6 if a1 == "sculp:lane" else float(q["w"]) + 0.22
		if u < -0.5 or u > float(q["a"]) + 0.3 or absf(v) > half:
			continue
		var left: float = -float(q["t"]) + (Sculp.comes(u) if a1 == "sculp:rolls" else u / float(q.get("fast", Sculp.ROLL["speed"])) if a1 == "sculp:lane" else (maxf(0.0, u - float(q.get("front", 0.0))) / float(Sculp.RIDE["fast"]) if a1 == "sculp:ride" else 0.0))
		if left > 0.3 or left < 0.02:
			continue
		var best := Vector2.ZERO
		var cost := INF
		for sd in [1.0, -1.0]:
			for turn in [0.0, 0.5, -0.5]:
				var way: Vector2 = (f.orthogonal() * sd).rotated(turn)
				var to: Vector2 = p + way * 2.6
				if not M._monsters.clear(to.x, to.y, 0.3, false) or _hot(to, 0.6) or not Busts.live.along(p, way, 2.6, 0.3).is_empty():
					continue
				var c: float = 0.3 * to.distance_to(boss.world) + 0.2 * to.distance_to(MID)
				if c < cost:
					cost = c
					best = way
		if best != Vector2.ZERO:
			h.auto_attack = false
			h.auto_whirl = false
			h.auto_dir = Vector2.ZERO
			h.auto_roll = p + best * 2.6
			print("CENSFIGHT   he rolls out of %s" % a1)
			_rolled = gap
			return true
	return false


## Behind which whole one the Hush does not reach him.
func _lee_near(p: Vector2) -> Vector2:
	var best := Vector2.INF
	for g in Light.GROUPS.size():
		if not Light.whole(g):
			continue
		for far in [1.1, 1.5, 2.0]:
			var c: Vector2 = Light.GROUPS[g][0]
			var q: Vector2 = c + (c - boss.world).normalized() * far
			if q.distance_to(p) < best.distance_to(p) and M._monsters.clear(q.x, q.y, 0.3, false) and Light.lee(boss.world, q):
				best = q
	return best


func _body_near(by: float):
	var best = null
	for b in M._monsters.list:
		if is_instance_valid(b) and not b.dead and b.h2 != null and b.h2.get_script() == Bodies and b.h2.reachable(b) and b.world.distance_to(h.world) < by:
			by = b.world.distance_to(h.world)
			best = b
	return best


## (the whole one he strikes awake: not where he stands, not far)
func _face_near(p: Vector2) -> Vector2:
	var best := Vector2.INF
	var cost := INF
	for g in Light.GROUPS.size():
		if not Light.whole(g):
			continue
		for b in Busts.live.standing(g + 1, Busts.WHOLE):
			var c: float = p.distance_to(b["at"]) + (2.5 if (b["at"] as Vector2).distance_to(boss.world) < 2.0 else 0.0) + 0.6 * maxf(0.0, (b["at"] as Vector2).distance_to(MID) - 6.0)
			if c < cost:
				cost = c
				best = b["at"]
	return best


var _side := 1.0
var _lunged := 1.5
var _stood := 0.0
var _round := 1.0
var _why := 0
func _playing(far: bool) -> void:
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	h.auto_whirl = false
	_n += 1
	var dt: float = M.get_process_delta_time()
	_rolled -= dt
	_open_wait -= dt
	var p: Vector2 = h.world
	var L = boss.h2.light
	var A = boss.h2.act
	var id: String = str(boss.h2.acts()[A["i"]]["id"]) if A != null else ""
	var at: float = A["t"] if A != null else 0.0
	var waves: Array = M._monsters.perils.list.filter(func(q): return q.get("a1") in ["cens:hush", "cens:flood"] and int(q["done"]) == 0).map(func(q): return q["a1"])
	if _rolls(1.4 if far else 2.0):
		_why = 1
		return
	# (one of them has him, or is at him: struck on the head)
	var b = _body_near(5.5 if far else (2.6 if h.root_t <= 0.0 else 3.0))
	if b != null and (h.root_t > 0.0 or not _hot(p, 0.4)):
		var off: float = b.world.distance_to(p)
		h._turn((b.world - p).normalized())
		if not far and off > 1.2 and h.root_t <= 0.0:
			_go(b.world - p)
		elif far and off < 2.6 and h.root_t <= 0.0 and posmod(_n, 40) < 16:
			_go(p - b.world)
			_why = 2
			return
		h.auto_attack = far or off < 1.75
		_why = 3
		return
	# (the Hush: into the lee of what stands whole)
	# (up close he does it when one stands near, and the first time; else he strikes on)
	if (id == "cens:hush" and at > 0.3 and at < 1.1) or waves.has("cens:hush"):
		var q := _lee_near(p)
		if q.distance_to(p) < (6.5 if far or int(M._monsters.used.get("cens_hush", 0)) < 2 else 2.2):
			if q.distance_to(p) > 0.2:
				_go(q - p)
			else:
				h._turn((boss.world - p).normalized())
			_why = 4
			return
	# (the flood: into the look of a face)
	if (id == "cens:flood" and at > 0.2 and at < 2.2) or waves.has("cens:flood") or (not L.flood.is_empty() and float(L.flood["k"]) > 0.2):
		var to := Vector2.INF
		for w in L.beams:
			if float(w["shut"]) >= 0.0:
				continue
			var o: Vector2 = Light.GROUPS[int(w["g"])][0]
			var q: Vector2 = o + w["dir"] * clampf((p - o).dot(w["dir"]), 1.8, 13.0)
			if q.distance_to(p) < to.distance_to(p):
				to = q
		if to != Vector2.INF:
			h._turn((boss.world - p).normalized())
			if to.distance_to(p) > 0.3:
				_go(to - p)
			else:
				h.auto_attack = far or p.distance_to(boss.world) < 1.8
			_why = 5
			return
	if _hot(p, 0.75 if posmod(_n / 80, 6) > 0 else 0.35) if far else (_struck_soon(p, 0.5) or (_hot(p, 0.0) and boss.world.distance_to(p) > 1.8)):
		var way := _out_of_it(p, boss.world, 7.0 if far else 1.4)
		if way != Vector2.ZERO:
			_go(way)
			if not far and p.distance_to(boss.world) < 1.7:
				h.auto_attack = true
			_why = 6
			return
	# (his last act: a face struck awake, as soon as none looks)
	if boss.h2.phase == 3 and L.night and L.beams.is_empty() and _open_wait <= 0.0 and id != "cens:blind" and not boss.h2.hid:
		var g := _face_near(p)
		if g != Vector2.INF:
			h._turn((g - p).normalized())
			var near: float = g.distance_to(p)
			if near > (5.5 if far else 1.35):
				_go(g - p)
			else:
				h.auto_attack = true
			_why = 7
			return
	if not L.beams.is_empty():
		_open_wait = 2.5
	var d: float = p.distance_to(boss.world)
	if boss.h2.hid:
		# (he knows not where from: on his guard, round the middle, never still)
		var c := p - MID
		_go(c.orthogonal().normalized() * _round + c.normalized() * ((4.4 if far else 2.8) - c.length()) * 0.6)
		_why = 8
		return
	if far:
		_keeps_off(p, d)
		_why = 9
		return
	# UP CLOSE: at his elbow on the screen's near side, on the hand he is on already, and strikes and strikes
	if id == "cens:light" and int(A["ph"]) < 2:
		# (under the rows, where he reaches him)
		var to := Vector2(24.6, clampf(boss.world.y - 0.6, 24.0, 36.0))
		if d < 2.1:
			h._turn((boss.world - p).normalized())
			h.auto_attack = true
		if p.distance_to(to) > 0.3:
			_go(to - p)
		return
	# (blind he is struck double: twice in a film the hero's whirl)
	if id == "cens:blind" and d < 1.8:
		h._turn((boss.world - p).normalized())
		if M._arg("whirl") == "1" and _whirled < 2 and at > 0.35 and at < 1.6:
			if _whirling <= 0.0:
				_whirling = 1.0
				_whirled += 1
			h.auto_whirl = true
		else:
			h.auto_attack = true
		_whirling -= dt
		return
	_whirling = 0.0
	# (HE KEEPS THE MIDDLE: far out at the wall he does not run after him, but lets him come)
	if d > 2.6 and boss.world.distance_to(MID) > 6.2 and id in ["cens:heads", "cens:cross", ""] and p.distance_to(MID) < 9.5:
		var to: Vector2 = MID + (boss.world - MID).normalized() * 1.6
		h._turn((boss.world - p).normalized())
		if p.distance_to(to) > 0.5:
			_go(to - p)
		return
	var on: Vector2 = p - boss.world
	if absf(on.x - on.y) > 0.8:
		_side = signf(on.x - on.y)
	h._turn((boss.world - p).normalized())
	# (in reach he strikes, wherever he stands, but behind him in the picture he goes round)
	if d < 1.65 and (on.x + on.y > -0.9 or posmod(_n, 50) > 18):
		h.auto_attack = true
		return
	var way := (Vector2(1.0, 0.1) if _side > 0.0 else Vector2(0.1, 1.0)).normalized()
	var spot: Vector2 = boss.world + way * 1.3
	if not M._monsters.clear(spot.x, spot.y, 0.3, false) or _struck_soon(spot, 0.5):
		way = (Vector2(0.1, 1.0) if _side > 0.0 else Vector2(1.0, 0.1)).normalized()
		spot = boss.world + way * 1.3
		if not M._monsters.clear(spot.x, spot.y, 0.3, false) or _struck_soon(spot, 0.5):
			spot = boss.world + on.normalized() * 1.3
	var to: Vector2 = spot - p
	if on.length() < 1.2 and on.dot(way) < 0.2:
		to = to.normalized() + on.normalized() * 0.9
	# (from a little way off he lunges at him)
	_lunged -= dt
	if d > 2.4 and d < 4.4 and _lunged <= 0.0 and h.root_t <= 0.0 and Busts.live.along(p, -on.normalized(), d - 0.8, 0.3).is_empty() and not _struck_soon(boss.world + on.normalized(), 0.4):
		_lunged = 3.2
		h.auto_lunge = boss.world + on.normalized() * 0.9
		return
	# (what comes down on his way is waited out)
	if _struck_soon(p + to.limit_length(0.9), 0.35) and not _struck_soon(p, 0.35):
		h.auto_attack = d < 1.75
		return
	_go(to)
	h.auto_attack = d < 1.75


## FROM FAR: six to eight tiles off, where nothing stands between them, on the move between his shots.
func _keeps_off(p: Vector2, d: float) -> void:
	var clear := func(from: Vector2) -> bool:
		var w: Vector2 = boss.world - from
		return M._monsters.sees(from, boss.world) and Busts.live.along(from, w.normalized(), w.length() - 0.7, 0.12).is_empty()
	var ok: bool = clear.call(p)
	if _last_way != Vector2.ZERO and ok and d > 5.6 and d < 9.0 and p.distance_to(MID) < 7.4:
		_last_way = Vector2.ZERO
	if d < 5.4 or d > 9.6 or not ok or p.distance_to(MID) > 8.8 or _last_way != Vector2.ZERO:
		var best := Vector2.INF
		var cost := INF
		for i in 24:
			for rad in [3.4, 5.0, 6.4]:
				var q: Vector2 = MID + Vector2.from_angle(i * TAU / 24.0) * rad
				if not M._monsters.clear(q.x, q.y, 0.3, false) or _hot(q, 0.7) or not clear.call(q):
					continue
				var c := 1.3 * absf(q.distance_to(boss.world) - 7.0) + 0.45 * q.distance_to(p) + 0.12 * maxf(0.0, (q.y - q.x) + 3.0)
				# (not past him)
				if (boss.world - p).normalized().dot((q - p).normalized()) > 0.5 and d < 7.5:
					c += 3.0
				if c < cost:
					cost = c
					best = q
		if best != Vector2.INF and best.distance_to(p) > 0.5:
			_last_way = best
			_go(best - p)
			# (a stop now and then to shoot, if he is not at his heels)
			if ok and posmod(_n, 44) > 14 and d > 2.8:
				h.auto_dir = Vector2.ZERO
				_shoot()
			return
	_last_way = Vector2.ZERO
	# (and he does not stand there: a few steps to the side between the shots)
	_stood += M.get_process_delta_time()
	if _stood > 2.6:
		if _stood > 3.0:
			_stood = 0.0
			_round = -_round if randf() < 0.4 else _round
		var w: Vector2 = (p - boss.world).normalized().orthogonal() * _round
		var to: Vector2 = p + w * 0.8
		if M._monsters.clear(to.x, to.y, 0.3, false) and not _hot(to, 0.8):
			_go(w)
			return
		_round = -_round
	_shoot()
