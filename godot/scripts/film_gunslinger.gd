## THE GUNSLINGER'S CYLINDER AND HIS WHIRL (`--only=gunslingerfilm --floor=floor2 --shots=<dir>`, with --write-movie): one scene without a cut: six taps at whoever comes, the reload, the
## Fan, the whirl through a pack, the whirl at one big enemy. No name, no bars, no buttons. FILM <second> <what> is told on the log.
##   `--all=1`: instead, ALL OF HIM in half a minute: he stands, walks, runs; six shots and the reload; the Fan; the roll; struck; the whirl among three and among eight; his fall.
##   `--december=1`: instead, twenty seconds of him as he was drawn in December: he stands one round, glides, runs, fires his six and reloads; two more, and he reloads on the run.
##   `--stills=1`: instead, he alone on that floor with all six, three, none, and tipped open: cyl_<floor>_<what>.png, the whole phone.
extends "res://scripts/film_twelve.gd"


var leans := Vector2.ZERO


func _free_all() -> void:
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	_falls = {}


func _still() -> void:
	super()
	h.lean = leans


## `spots`: [along his way, across it]; `lives`: how many whole shots of his whirl each stands.
func _pack(spots: Array, pace: float, lives: float) -> void:
	var before := foes_.size()
	_wave(spots, pace)
	for m in foes_.slice(before):
		m.max_life = h.avg_hit(2, 1.0) * lives
		m.life = m.max_life


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	if M._arg("laid") != "":
		M.visit_keep = {"place": M._arg("floor"), "seed": 4242, "layout": M._arg("laid")}
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor2", "start" if M._arg("laid") == "" else "down")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	_kinds = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist"]
	_free_all()
	side = Vector2(0.95, -0.3).normalized() if M._arg("way") == "" else Vector2.from_angle(deg_to_rad(float(M._arg("way"))))
	var room := _place()
	await M._wait(1.0)
	M.get_tree().process_frame.connect(_still)
	await ready("spellslinger", [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	h.talents = []
	h.talents_changed()
	h.arm()
	M.loot.points = 0
	h.world = room
	h._place()
	M._touch.set_process(false)
	h.unhurt = true
	h._turn(side)
	await M._wait(3.0)
	if M._arg("stills") == "1":
		for q in [["six", 6], ["three", 3], ["none", 0]]:
			h.kit.loaded = q[1]
			await M._wait(1.0)
			await _snap_(str(q[0]))
		h.kit.reload_t = 1.5
		await M._wait(0.8)
		await _snap_("open")
		# (at the picture's upper edge: beside him; in town: none)
		await M._wait(2.0)
		for y in [190.0, -190.0]:
			leans = Vector2(0, y)
			await M._wait(1.5)
			await _snap_("edge%d" % int(y))
		leans = Vector2.ZERO
		h.in_town = true
		await M._wait(1.5)
		await _snap_("town")
		h.in_town = false
		M.get_tree().process_frame.disconnect(_still)
		return
	var f0 := Engine.get_process_frames()
	h.sfx.told = []
	var tell := func(w: String) -> void: print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, w])
	if M._arg("all") == "1":
		await _all(tell)
		return
	if M._arg("december") == "1":
		await _december(tell)
		return
	# SIX TAPS, and the reload
	_wave([[3.4, 0.0], [4.6, 0.7], [5.8, -0.6], [7.0, 0.3], [8.0, -0.4]], 1.7)
	tell.call("begin")
	await _play(5.75, func(t: float) -> void:
		if t > 0.3 and h.kit.reload_t <= 0.0 and h.kit.reloads == 0:
			_to_near()
			h.auto_attack = true
		else:
			h.auto_attack = false)
	h.auto_attack = false
	tell.call("fan")
	for m in foes_.duplicate():
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) > 7.0:
			M._monsters.list.erase(m)
			m.queue_free()
			foes_.erase(m)
	_wave([[4.0, 0.0], [4.6, 0.15], [5.2, -0.1], [5.8, 0.1]], 2.4)
	await _play(1.7, func(t: float) -> void:
		var m = _nearest()
		h.touch_aim = {} if m == null else {1: m.world}
		if t > 0.35 and t < 0.45:
			_to_near()
		h.auto_whirl = t > 0.45 and t < 0.6)
	h.auto_whirl = false
	print("FILM fans sent: %d, the lights left %d" % [h.uses[1], h.kit.loaded])
	_clear_waits()
	# THE WHIRL THROUGH A PACK
	_pack([[2.6, 0.5], [3.1, -0.9], [2.0, 2.1], [0.9, -2.7], [-0.7, 2.6], [-1.5, -2.2], [-2.6, 0.7], [3.6, 1.9], [4.5, -0.1], [4.4, -2.1], [5.3, 1.1], [5.9, -0.9], [2.9, 3.4], [6.6, 0.4], [-2.4, -1.0], [1.6, -3.7]], 0.5, 1.25)
	await _play(0.35)
	h.aim_hold.start(side, "test")
	tell.call("whirl")
	await _play(3.25, func(t: float) -> void:
		h.auto_dir = Vector2(0.62, 0.1) if t > 0.7 and t < 2.7 else Vector2.ZERO)
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	await _play(0.85)
	h.aim_hold.clear()
	_clear_waits()
	# THE WHIRL AT ONE BIG ENEMY
	for m in foes_:
		if is_instance_valid(m) and not m.dead:
			M._monsters.list.erase(m)
			m.queue_free()
	foes_ = []
	var small := _kinds
	_kinds = [M._arg("big") if M._arg("big") != "" else "brute"]
	_pack([[3.3, 0.0]], 0.8, 1e5)
	_kinds = small
	await _play(0.3)
	h.aim_hold.start(side, "test")
	tell.call("big")
	await _play(2.9)
	h.aim_hold.let_go()
	await _play(1.4)
	h.aim_hold.clear()
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)


func _snap_(w: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/cyl_%s_%s.png" % [dir, M._arg("floor"), w])


## (as his thumb leads him, on the picture: `u`, as long as the stick is pushed)
func _goes(u: Vector2, secs: float) -> void:
	h.auto_dir = u
	await _play(secs)
	h.auto_dir = Vector2.ZERO


## (he runs back to `to`, by himself, `most` seconds at most)
func _back(to: Vector2, most: float) -> void:
	var t := 0.0
	while t < most and h.world.distance_to(to) > 0.25:
		var d: Vector2 = Iso.to_screen(to.x, to.y) - Iso.to_screen(h.world.x, h.world.y)
		h.auto_dir = d.normalized()
		await _play(1.0 / 30.0)
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO


func _december(tell: Callable) -> void:
	var room: Vector2 = h.world
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	tell.call("begin")
	await _play(2.65)
	tell.call("glide")
	await _goes(Vector2(0.9, 0.45).normalized() * 0.24, 1.9)
	tell.call("run")
	await _goes(Vector2(-1.0, 0.1).normalized(), 0.95)
	await _goes(Vector2(0.2, -1.0).normalized(), 0.45)
	await _back(room, 1.6)
	await _play(0.4)
	tell.call("six")
	h._turn(side)
	_wave([[3.4, 0.0], [4.4, 0.6], [5.2, -0.5], [6.0, 0.4], [6.8, -0.3], [4.6, 3.2], [3.9, -3.4]], 0.9)
	await _play(6.1, func(_t: float) -> void:
		if h.kit.reload_t <= 0.0 and h.kit.reloads == 0:
			_to_near()
		h.auto_attack = h.kit.reload_t <= 0.0 and h.kit.reloads == 0)
	h.auto_attack = false
	tell.call("two")
	h.kit.loaded = 2
	_wave([[4.2, 0.4], [5.0, -0.5]], 0.9)
	await _play(1.45, func(_t: float) -> void:
		if h.kit.reload_t <= 0.0:
			_to_near()
		h.auto_attack = h.kit.reload_t <= 0.0)
	h.auto_attack = false
	await _goes(Vector2(-1.0, -0.2).normalized(), 0.7)
	await _goes(Vector2(-0.3, 1.0).normalized(), 0.55)
	await _back(room, 1.2)
	await _play(1.0)
	tell.call("last")
	for m in foes_.duplicate():
		if is_instance_valid(m) and not m.dead and m.world.distance_to(h.world) < 2.5:
			M._monsters.list.erase(m)
			m.queue_free()
			foes_.erase(m)
	await _play(1.9)
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_still)


## Foes all round him, one to a place: [how far round from his way, degrees; tiles off], each able to stand `lives` of his whirl's whole shots.
func _ring(places: Array, pace: float, lives: float) -> void:
	var before := foes_.size()
	for q in places:
		_call(h.world + side.rotated(deg_to_rad(float(q[0]))) * float(q[1]), pace)
	for m in foes_.slice(before):
		m.max_life = maxf(1.0, h.avg_hit(2, 1.0) * lives)
		m.life = m.max_life


## (nobody of one scene is there in the next, nor lies there: those left fade, `secs` long)
func _none_left(secs := 0.0) -> void:
	var gone := []
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and (foes_.has(m) or m.dead):
			gone.append(m)
	for m in foes_:
		if is_instance_valid(m) and not gone.has(m):
			gone.append(m)
	foes_ = []
	var n := int(secs * 30.0)
	for k in n:
		for m in gone:
			if is_instance_valid(m):
				m.modulate.a = 1.0 - (k + 1.0) / n
		await _play(1.0 / 30.0)
	for m in gone:
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()


func _whirls(secs: float, after: float, goes := Vector2.ZERO) -> void:
	h.aim_hold.start(side, "test")
	await _play(secs, func(t: float) -> void:
		h.auto_dir = goes if t > 0.7 and t < secs - 0.4 else Vector2.ZERO)
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	await _play(after)
	h.aim_hold.clear()
	_clear_waits()


## HOW MUCH OF HIM IS HELD, told each half second. A sheet is let go of 6 seconds after it was last wanted, by the clock; a film is made slower than it runs, so it is reckoned here in the
## film's own seconds: every sheet wanted in the last 6, in bytes as the game holds them.
var _weighed := {}
var _was_used := {}
var _wanted_at := {}


func _weighs() -> void:
	var f := Engine.get_process_frames()
	if h.art == null:
		return
	for q in h.art._ptex:
		if not _weighed.has(q):
			_weighed[q] = (h.art._ptex[q] as Texture2D).get_image().get_data().size()
		if int(h.art._pused.get(q, 0)) != int(_was_used.get(q, 0)):
			_was_used[q] = int(h.art._pused.get(q, 0))
			_wanted_at[q] = f
	if f % 15 != 0:
		return
	var sum := 0
	var of := {}
	for q in _wanted_at:
		if f - int(_wanted_at[q]) <= int(30.0 * h.art.PACK_KEEP / 1000.0) + 30:
			sum += int(_weighed[q])
			var l: String = str(h.art._packs[q]["sheet"]).get_slice("-", 1)
			of[l] = int(of.get(l, 0)) + 1
	print("HELD %d %.2f MB %s" % [f, sum / 1048576.0, of])


## ALL OF HIM, on the canyon's open ground: he stands, glides, shoots six and reloads, fans, rolls, whirls twice among those who come at him from all round, and falls.
func _all(tell: Callable) -> void:
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	M.get_tree().process_frame.connect(_weighs)
	var walk := Vector2(0.3, 0.9).normalized() * 0.24
	await _goes(-walk, 1.6)
	h._turn(side)
	await _play(0.3)
	tell.call("begin: he stands")
	await _play(1.0)
	tell.call("glides")
	await _goes(walk, 1.6)
	_ring([[25, 4.4], [65, 4.6], [105, 4.6], [45, 6.0], [88, 6.0], [128, 5.2], [2, 5.6]], 0.3, 0.1)
	h._turn(side)
	await _play(0.2)
	tell.call("six shots, and the reload")
	await _play(5.7, func(_t: float) -> void:
		var go: bool = h.kit.reload_t <= 0.0 and h.kit.reloads == 0
		if go:
			_to_near()
		h.auto_attack = go)
	h.auto_attack = false
	await _none_left(0.2)
	_wave([[4.0, 0.0], [4.6, 0.6], [5.2, -0.5], [5.8, 0.2]], 0.8)
	h._turn(side)
	tell.call("the Fan")
	await _play(1.6, func(t: float) -> void:
		var m = _nearest()
		h.touch_aim = {} if m == null else {1: m.world}
		h.auto_whirl = t > 0.15 and t < 0.3)
	h.auto_whirl = false
	h.touch_aim = {}
	_clear_waits()
	await _none_left(0.2)
	tell.call("the roll")
	h.auto_roll = h.world + Vector2(1.0, 0.3).normalized() * 3.0
	await _play(0.7)
	# (he turns to who looks on, so that his stop is seen from the front)
	side = Vector2(0.25, 1.0).normalized()
	h._turn(side)
	h.kit.full_again()
	h.kit.reload_t = 0.0
	_ring([[-15, 4.2], [48, 4.8], [100, 4.0], [160, 4.9], [215, 4.1], [285, 4.6]], 0.45, 1.5)
	await _play(0.55)
	tell.call("the whirl, among six")
	await _whirls(2.7, 1.25)
	await _none_left(0.25)
	side = Vector2(0.35, 1.0).normalized()
	_ring([[0, 4.4], [45, 5.0], [90, 4.1], [135, 5.0], [180, 4.3], [225, 5.1], [270, 4.2], [315, 5.0]], 0.7, 2.0)
	h._turn(side)
	await _play(0.5)
	tell.call("the whirl, among eight")
	await _whirls(3.05, 1.35)
	await _none_left(0.25)
	side = Vector2(1.0, 1.0).normalized()
	h._turn(side)
	await _play(0.3)
	tell.call("his fall")
	h.sfx.voice(h.cls, "death")
	h.sfx.play_new("death", -2.0)
	h.stays_down = true
	h.alive = false
	h._down_for = 0.0
	await _play(3.0)
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	h.alive = true
	M.get_tree().process_frame.disconnect(_weighs)
	M.get_tree().process_frame.disconnect(_still)
