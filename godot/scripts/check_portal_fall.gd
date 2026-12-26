## THE WAY THROUGH, LOOKED AT (portal_fall.gd; `--only=portalfall --portalrun=1 --levels=2:furnace,5:lair [--home=1] [--cls=mage] [--least=1.3]`, with a screen and `--fixed-fps 30`): each
## level gone to from his town through the wheel as one goes, every frame of the trip kept (`f_<n>_<level>.jpg`), and home again. A line a frame: how much of it is the lightest
## ink, and how much of it is one colour: never one colour, never more than a quarter white, from the moment the light has all the screen till he stands there.
extends RefCounted

const Ahead := preload("res://scripts/portal_ahead.gd")
var M
var h
var _dir := ""
var _n := 0
var _on := ""
var _bad := 0
var _seen := 0
var _most := [0.0, 0.0]


func run(main, hero, dir: String) -> void:
	M = main
	h = hero
	_dir = dir
	var W = load("res://scripts/check_portal_wait.gd").new()
	W.M = M
	W.h = h
	Ahead.least = float(M._arg("least")) if M._arg("least") != "" else 1.3
	RenderingServer.frame_post_draw.connect(_look)
	var L: PackedStringArray = M._arg("levels").split(",", false) if M._arg("levels") != "" else PackedStringArray(["2:furnace", "5:lair"])
	if M._arg("film") == "1":
		for q in L:
			await _film(W, int(q.get_slice(":", 0)), q.get_slice(":", 1))
		print("PORTALFALL FILMED")
		return
	if M._arg("heroes") == "1":
		await _heroes(W)
		return
	var before := float(M._arg("before")) if M._arg("before") != "" else 0.2
	for q in L:
		var lv := int(q.get_slice(":", 0))
		W._stand_in_town(lv, q.get_slice(":", 1))
		await M._wait(float(M._arg("stay")) if M._arg("stay") != "" else 2.5)
		await _fetched()
		var P = M.town.portal
		M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
		h.world = Vector2(P.at.x - 0.2, P.at.y + 2.6)
		h._place()
		M.town.way_out._armed = true
		while not P.state in ["taking", "gone"]:
			if P.state == "open" and before > 0.4:
				_on = "%d_in" % lv
			await M.get_tree().process_frame
		if before > 0.2:
			_on = "%d_in" % lv
		while not M.ahead.going:
			await M.get_tree().process_frame
		_on = "%d_in" % lv
		while M.ahead.going:
			await M.get_tree().process_frame
		_heard("in %d" % lv)
		await M._wait(float(M._arg("after")) if M._arg("after") != "" else 0.4)
		_on = ""
		if M._arg("home") == "1":
			await M._wait(1.0)
			for m in M._monsters.list.duplicate():
				if is_instance_valid(m):
					M._monsters.take_off(m)
			M._monsters.boss_fell = true
			await M._wait(2.0)
			await _fetched()
			_on = "%d_home" % lv
			M._into_light()
			await M.get_tree().process_frame
			while M.ahead.going:
				await M.get_tree().process_frame
			_heard("home %d" % lv)
			await M._wait(float(M._arg("after")) if M._arg("after") != "" else 1.2)
			_on = ""
	print("PORTALFALL DONE %d frames, %d wrong; the most of one colour %.0f %%, of white %.0f %%" % [_seen, _bad, _most[0] * 100.0, _most[1] * 100.0])


## `--heroes=1`: each of them on the way down, six pictures from one fall, his part of the screen alone (`h_<hero>_<n>.png`).
func _heroes(W) -> void:
	W._stand_in_town(2, "furnace")
	await M._wait(1.5)
	var F = M.ahead.fall
	for c in ["warrior", "ranger", "mage", "warlock", "brawler", "tinkerer", "assassin", "cannoneer", "cleric", "gladiator", "necromancer", "spellslinger"]:
		M.set_class(c, true)
		await M._wait(0.2)
		F.begin(Vector2(633, 292), false)
		M.ahead._layer.visible = true
		F.fill(1.0)
		for n in 6:
			for i in 7:
				await M.get_tree().process_frame
			await RenderingServer.frame_post_draw
			var i: Image = M.get_viewport().get_texture().get_image()
			var at: Vector2 = F._shown.position + F._him.position * F._each - Vector2(0, 36)
			i.get_region(Rect2i(Vector2i(at) - Vector2i(110, 100), Vector2i(220, 200))).save_png(_dir + "/h_%s_%d.png" % [c, n])
		F.end()
		M.ahead._layer.visible = false
	print("PORTALFALL HEROES DONE")


## `--film=1` (tools/portal_fall_film.sh): one going there and back in its own time, as one plays it: to the open wheel, down, a few steps there, into the light, home. Its
## pictures by the number of the game's own frame, which its sound keeps too.
func _film(W, lv: int, card: String) -> void:
	W._stand_in_town(lv, card)
	await M._wait(1.0)
	await _fetched()
	var P = M.town.portal
	M.town.talker._said_now = {"wordsmith": true, "armourer": true, "mystic": true, "stranger": true}
	h.world = M._free_near(Vector2(P.at.x + 1.7, P.at.y + 5.2))
	h._place()
	await M._wait(8.0)
	var C = load("res://scripts/check_one_run.gd").new()
	C.M = M
	C.h = h
	_mark("town %d" % lv)
	var front := Vector2(P.at.x - 0.2, P.at.y + 2.6)
	await M._wait(0.4)
	while not M.ahead.going:
		_stick(front - h.world if h.world.distance_to(front) > 0.3 and P.state != "taking" else Vector2.ZERO)
		await M.get_tree().process_frame
	_stick(Vector2.ZERO)
	_mark("falls %d" % lv)
	while M.ahead.going:
		await M.get_tree().process_frame
	_mark("there %d" % lv)
	_heard("in %d" % lv)
	h.unhurt = true
	await M._wait(0.9)
	var t := 0.0
	var way: Vector2 = M.map.start_face if M.map.start_face != Vector2.ZERO else Vector2(1, 0)
	while t < 1.3:
		_stick(way)
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	_stick(Vector2.ZERO)
	await M._wait(0.2)
	_mark("cut %d" % lv)
	_on = ""
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.take_off(m)
	M._monsters.boss_fell = true
	await M._wait(2.0)
	await _fetched()
	while M.home_way == null or not M.home_way.open():
		await M.get_tree().process_frame
	await M._wait(0.8)
	_mark("light %d" % lv)
	while not M.ahead.going:
		_stick(M.home_way.at - h.world if is_instance_valid(M.home_way) and M.home_way.state == "open" else Vector2.ZERO)
		await M.get_tree().process_frame
	_stick(Vector2.ZERO)
	_mark("falls home %d" % lv)
	while M.ahead.going:
		await M.get_tree().process_frame
	_mark("home %d" % lv)
	_heard("home %d" % lv)
	await M._wait(3.2)
	_mark("end %d" % lv)
	_on = ""


## (his own stick, as a player holds it: a way over the floor)
func _stick(g: Vector2) -> void:
	var d := Vector2((g.x - g.y) * 32.0, (g.x + g.y) * 16.0).normalized()
	for q in [["move_right", d.x], ["move_left", -d.x], ["move_down", d.y], ["move_up", -d.y]]:
		if q[1] > 0.01:
			Input.action_press(q[0], q[1])
		else:
			Input.action_release(q[0])


func _mark(what: String) -> void:
	_on = what
	print("PORTALFALL MARK %s %d" % [what, Engine.get_process_frames()])


## (what the next place needs is in hand)
func _fetched() -> void:
	var t0 := Time.get_ticks_msec()
	while (M.ahead.plan.is_empty() or M.ahead._task >= 0 or M.ahead._asked != "" or not M.ahead._jobs.is_empty()) and Time.get_ticks_msec() - t0 < 60000:
		await M.get_tree().process_frame


func _heard(what: String) -> void:
	print("PORTALFALL %s: heard %s" % [what, ", ".join(M.ahead.fall.told.map(func(q): return "%.2f %s" % q))])


func _look() -> void:
	if _on == "":
		return
	var i: Image = M.get_viewport().get_texture().get_image()
	if M._arg("film") == "1":
		i.save_jpg(_dir + "/fr_%06d.jpg" % Engine.get_process_frames(), 0.95)
		return
	i.save_jpg(_dir + "/f_%04d_%s.jpg" % [_n, _on], 0.95)
	_n += 1
	if not M.ahead.going or M.ahead.fall._reach < 700.0:
		return
	# (every eighth dot each way is enough to know)
	i.resize(i.get_width() / 8, i.get_height() / 8, Image.INTERPOLATE_NEAREST)
	i.convert(Image.FORMAT_RGB8)
	var d := i.get_data()
	var many := {}
	var white := 0
	for k in range(0, d.size(), 3):
		var c := d[k] * 65536 + d[k + 1] * 256 + d[k + 2]
		many[c] = int(many.get(c, 0)) + 1
		if d[k] > 200 and d[k + 1] > 200 and d[k + 2] > 200:
			white += 1
	var most: float = float(many.values().max()) / (d.size() / 3.0)
	var w := white / (d.size() / 3.0)
	_most = [maxf(_most[0], most), maxf(_most[1], w)]
	_seen += 1
	if most > 0.5 or w > 0.25:
		_bad += 1
		print("PORTALFALL WRONG %s frame %d: %.0f %% of it one colour, %.0f %% white" % [_on, _n - 1, most * 100.0, w * 100.0])
