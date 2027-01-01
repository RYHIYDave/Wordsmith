## THE GUNSLINGER'S CYLINDER AND HIS WHIRL (`--only=gunslingerfilm --floor=floor2 --shots=<dir>`, with --write-movie): one scene without a cut: six taps at whoever comes, the reload, the
## Fan, the whirl through a pack, the whirl at one big enemy. No name, no bars, no buttons. FILM <second> <what> is told on the log.
##   `--all=1`: instead, ALL OF HIM in half a minute: he stands, walks, runs; six shots and the reload; the Fan; the roll; struck; the whirl among three and among eight; his fall.
##   `--december=1`: instead, twenty seconds of him as he was drawn in December: he stands one round, glides, runs, fires his six and reloads; two more, and he reloads on the run.
##   `--fight=1`: instead, HE FIGHTS, in his new paint: about 23 seconds on a floor painted anew, always on the move; four kinds of its monsters in six figures walk in from outside the picture; tools/gunslinger_paint_film.sh makes it.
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


## (film_ranger_mage.gd: the same film with another)
func _hero() -> String:
	return "spellslinger"


func run(main, hero, d: String) -> void:
	await start(main, hero, d)
	if M._arg("laid") != "":
		M.visit_keep = {"place": M._arg("floor"), "seed": 4242, "layout": M._arg("laid")}
	if M._arg("fight") == "1" or M._arg("look") == "1":
		# (the floor's first laying, each time the same)
		load("res://scripts/new_floor.gd").on = false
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
	await ready(_hero(), [])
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
	if M._arg("whole") == "1":
		await _whole()
		M.get_tree().quit()
		return
	if M._arg("places") == "1":
		await _places()
		return
	if M._arg("look") == "1":
		await _look()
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
	if M._arg("near") == "1":
		await _close(tell)
		return
	if M._arg("fight") == "1":
		await _fight(tell)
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


## `--near=1`: THE FILM THAT IS ABOUT HIM: near all the time, on an open floor (WS_LAYING=floor9_n1 keeps the same laying): first each of his moves alone against three, from several sides, a breath between them; then the crowd, thirteen at
## a time, on and on over the floor, and one big one.
var _keeps := 0
var _small: Array = []
var _next_one := 0.0


## Every picture: as one falls another comes in from outside the picture, now from here and now from there.
func _stream() -> void:
	# (nobody of the floor's own comes into the picture)
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m) and not foes_.has(m):
			M._monsters.list.erase(m)
			m.queue_free()
	_next_one -= M.get_process_delta_time()
	if _next_one > 0.0 or foes_.filter(func(m): return is_instance_valid(m) and not m.dead).size() >= _keeps:
		return
	_next_one = 0.09
	var at: Vector2 = h.world - _mid + Vector2.from_angle(fposmod(_n * 2.39996, TAU)) * 8.4
	var m = _one_of(_small[_n % _small.size()], at.dot(RIGHT), at.dot(DOWN), 4.2, 2.1 + 0.5 * (_n % 4), 0.9, 2, false)
	if m != null:
		_halts[m] = [2.1 + 0.5 * (_n % 4), 4.6, 3.0, 0.0]


## One shot at `m`, and a breath.
func _one_shot(m, breath: float) -> void:
	var was: int = h.uses[0]
	var t := 0.0
	while h.uses[0] == was and t < 1.0:
		h._turn((m.world - h.world).normalized())
		h.touch_aim = {0: m.world}
		h.auto_attack = true
		await _play(1.0 / 30.0)
		t += 1.0 / 30.0
	h.auto_attack = false
	await _play(breath)
	h.touch_aim = {}


func _close(tell: Callable) -> void:
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	_mid = h.world
	_lies = 0.55
	_small = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["cultist", "dagger", "chanter"]
	leans = Vector2(0, -52)
	h._cam.zoom = Vector2.ONE * 2.0
	M.get_tree().process_frame.connect(_crowd)
	# (their pictures fetched before, far away)
	for k in _small + ["brute"]:
		_one_of(k, 0.0, -14.0, 0.0, 99.0, 1.0, 0, false)
	await M._wait(1.0)
	_free_all()
	_halts = {}
	var three := []
	for q in [[3.6, 1.2], [3.2, -3.0], [-3.8, 1.0]]:
		three.append(_one_of(_small[three.size() % _small.size()], q[0], q[1], 0.0, 1.5, 1000.0, 0, false))
	h._turn(DOWN)
	await M._wait(1.2)
	# EACH MOVE ALONE
	M.get_tree().process_frame.connect(_stream)
	_clock = 0.0
	tell.call("begin: he stands")
	await _play(0.7)
	tell.call("six shots, three ways")
	for k in 6:
		await _one_shot(three[k / 2], 0.34 if k < 5 else 0.42)
	tell.call("the reload")
	h._turn(Vector2(1, 0))
	await _play(1.75, func(_t: float) -> void: h._turn(Vector2(1, 0)))
	tell.call("scattershot")
	await _fan_at(three[0])
	await _play(0.35)
	# (loaded again: shooting as he runs, backing away from one, then across before another; and struck)
	h.kit.full_again()
	tell.call("shots on the run")
	_aims = three[0]
	_fires = true
	await _play(0.95, func(_t: float) -> void:
		h.touch_aim = {0: three[0].world}
		h.auto_attack = true
		h.auto_dir = -RIGHT)
	await _play(0.95, func(_t: float) -> void:
		h.touch_aim = {0: three[1].world}
		h.auto_attack = true
		h.auto_dir = RIGHT)
	_fires = false
	h.auto_attack = false
	h.auto_dir = Vector2.ZERO
	h.touch_aim = {}
	await _play(0.45)
	tell.call("struck")
	h._turn((three[0].world - h.world).normalized())
	await _play(0.1)
	h.kit.rocked(false)
	h._flash = 0.15
	await _play(0.75)
	tell.call("the roll")
	h.auto_roll = h.world - RIGHT * 2.3
	await _play(0.95)
	h.kit.full_again()
	_clear_waits()
	tell.call("the Dance")
	await _dances(1.9, [], 0.75)
	# THE CROWD, and the big one
	for m in three:
		m.life = 1.0
		m.max_life = 1.0
	_keeps = 13
	_next_one = 0.0
	tell.call("the crowd")
	var w := [[-1.4, -1.2], [0.0, -2.2], [1.6, -1.6], [2.6, 0.0], [3.0, 1.6]]
	for q in w.slice(0, 5):
		await _runs(0.72, [_pt(q[0], q[1])], true)
	tell.call("the Dance in the crowd")
	_clear_waits()
	await _dances(3.2, [_pt(3.4, 2.8), _pt(1.6, 3.4), _pt(-0.6, 2.4), _pt(-1.6, 0.4)], 0.45)
	# (the big one comes, and the others keep out of his way)
	_keeps = 9
	var big := _one_of("brute", (h.world - _mid).dot(RIGHT) + 8.0, (h.world - _mid).dot(DOWN) - 2.0, 3.0, 2.4, 9.0, 0, false)
	tell.call("the big one")
	for k in 4:
		await _runs(0.28, [h.world + RIGHT.rotated(k * 1.3) * 2.0])
		_aims = big
		_fires = true
		await _play(0.43, _hand)
		_fires = false
	_clear_waits()
	h.kit.full_again()
	await _play(0.1)
	await _fan_at(big)
	await _play(0.5)
	tell.call("the last Dance")
	_clear_waits()
	h.kit.reload_t = 0.0
	await _dances(2.3, [_pt(-3.0, -1.0), _pt(-4.4, 0.6)], 0.7)
	_keeps = 0
	await _play(0.9)
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_stream)
	M.get_tree().process_frame.disconnect(_crowd)
	M.get_tree().process_frame.disconnect(_still)


## `--whole=1` (THE HEROES FIRST): whether he is ever shown as he was. Each thing he does, standing and on the run every way, its pictures told in turn ("OLD": one of the figure of before); a picture of some.
var _seen: Array = []
var _olds := 0


var _shoots := false


func _sees() -> void:
	if _shoots:
		h.auto_attack = true
	var n := str(h.first.now.get("name", "")) if h.first != null else ""
	if n == "" or h.first == null or not h.first.shows():
		n = "OLD"
		_olds += 1
	if _seen.is_empty() or _seen[-1][0] != n:
		_seen.append([n, 0])
	_seen[-1][1] += 1


func _told(what: String) -> void:
	print("WHOLE %-22s %s" % [what, " ".join(_seen.map(func(q): return "%s %d" % q))])
	_seen.clear()


func _whole() -> void:
	h.unhurt = true
	_wave([[5.0, 0.0]], 0.01)
	_to_near()
	var me: Vector2 = h.world
	M.get_tree().process_frame.connect(_sees)
	_shoots = true
	await M._wait(6.0)
	_shoots = false
	_told("taps, standing")
	var ways := {"ahead": 0.0, "left": -90.0, "back": 180.0, "right": 90.0}
	for w in ways:
		var to = near_one()
		h.world = me
		await M._wait(0.3)
		_seen.clear()
		var on: Vector2 = to.world - h.world if to != null else Vector2(1, 0)
		var u := preload("res://scripts/iso.gd").to_screen(on.x, on.y).normalized()
		h.auto_dir = u.rotated(deg_to_rad(ways[w]))
		_shoots = true
		for k in 4:
			await M._wait(0.8)
			await _snap_("run_%s_%d" % [w, k])
		_shoots = false
		await M._wait(0.9)
		h.auto_dir = Vector2.ZERO
		_told("taps, " + w)
		await M._wait(1.6)
		_seen.clear()
	await M._wait(2.0)
	for going in [false, true]:
		h.world = me
		h.auto_dir = Vector2(1, 0.3) if going else Vector2.ZERO
		h.auto_roll = h.world + Vector2(2.5, 0)
		await M._wait(1.6)
		_told("a roll" + (", running on" if going else ""))
		h.touch_aim = {1: near_one().world}
		h.auto_whirl = true
		await M._wait(0.15)
		h.auto_whirl = false
		await M._wait(0.3)
		await _snap_("fan_%s" % going)
		await M._wait(1.2)
		h.touch_aim = {}
		_told("Scattershot" + (", running" if going else ""))
		await M._wait(1.6)
		_seen.clear()
	h.auto_dir = Vector2.ZERO
	await M._wait(1.0)
	h.unhurt = false
	# (the film keeps him whole each picture, and nobody would see that he was struck)
	if M.get_tree().process_frame.is_connected(_still):
		M.get_tree().process_frame.disconnect(_still)
	for going in [false, true]:
		h.auto_dir = Vector2(-1, 0.1) if going else Vector2.ZERO
		await M._wait(0.2)
		_seen.clear()
		h._invuln = 0.0
		var life: float = h.life
		h.hurt_by(h.max_life * 0.3, "phys", [], {}, near_one())
		print("WHOLE he lost %.1f of %.0f" % [life - h.life, h.max_life])
		await M._wait(0.9)
		_told("struck" + (", running" if going else ""))
	h.auto_dir = Vector2.ZERO
	M.get_tree().process_frame.disconnect(_sees)
	print("WHOLE DONE: %d pictures of the figure of before" % _olds)


func near_one():
	var best = null
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and (best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world)):
			best = m
	return best


## `--places=1` (THE HEROES FIRST): what no fight shows, a picture each: every pair of wands, a word's fire, walking slowed, struck, in town standing and running, his bag, and as he lies.
func _places() -> void:
	var hand: Dictionary = M.loot.gear["mainhand"].duplicate(true)
	for q in [["bleached", "Bleached Wand", 0], ["horn", "Horn Wand", 1], ["hunting", "Hunting Wand", 1], ["rare", "Hunting Wand", 3]]:
		M.loot.gear["mainhand"]["base"] = q[1]
		M.loot.gear["mainhand"]["rarity"] = q[2]
		await M._wait(0.3)
		await _snap_("pair_" + str(q[0]))
	M.loot.gear["mainhand"] = hand
	_wave([[5.0, 0.0]], 0.01)
	for w in ["fire", "frost", "power"]:
		h.loadout.set_level(20, true)
		h.loadout.put(0, "front", w)
		h.arm()
		await M._wait(0.6)
		_to_near()
		h.auto_attack = true
		for i in 40:
			await M.get_tree().process_frame
			if str(h.first.now.get("name", "")).begins_with("tap") and int(h.first.now["i"]) == int(h.first.now["L"]["hit"]):
				break
		await _snap_("word_" + w)
		h.auto_attack = false
		h.loadout.take(0, "front", 0)
	await M._wait(2.0)
	for f in [false, true]:
		h.kit.rocked(f)
		await M._wait(0.1)
		await _snap_("struck_%s" % ("behind" if f else "before"))
		await M._wait(0.8)
	h.in_town = true
	await M._wait(0.6)
	await _snap_("town")
	h.auto_dir = Vector2(1, 0.2)
	await M._wait(0.5)
	await _snap_("town_run")
	h.auto_dir = Vector2.ZERO
	h.in_town = false
	h.unhurt = false
	h.alive = false
	h._down_for = 0.0
	for k in 4:
		h._down_for = [0.25, 0.8, 1.2, 1.8][k]
		await M.get_tree().process_frame
		await _snap_("fall_%d" % k)
	h.alive = true
	M.get_tree().process_frame.disconnect(_still)
	for n in M.get_children():
		if n is CanvasLayer:
			n.visible = true
	M._inv.toggle()
	M._inv.open_on(0)
	M._inv._page = "gear"
	await M._wait(0.6)
	await _snap_("bag")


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


## ALL OF HIM, on the canyon's open ground: he stands facing us, walks toward us and away, shoots six before him and to both sides and reloads, fans, rolls, whirls among eight, and, left alone,
## crosses his arms.
func _all(tell: Callable) -> void:
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	M.get_tree().process_frame.connect(_weighs)
	var us := Vector2(1.0, 1.0).normalized()
	side = us
	h._turn(side)
	await _play(0.4)
	h.kit._stands = -1.0
	tell.call("begin: at rest, facing us")
	await _play(4.0)
	tell.call("walks toward us, and away")
	await _goes(Vector2(0.0, 1.0) * 0.24, 1.35)
	await _goes(Vector2(0.0, -1.0) * 0.24, 1.35)
	h._turn(side)
	_ring([[0, 4.2], [-82, 4.6], [80, 4.9], [12, 5.3], [-68, 5.7], [66, 6.1], [-10, 6.6]], 0.25, 0.1)
	await _play(0.25)
	tell.call("six shots, before him and to both sides, and the reload")
	await _play(5.7, func(_t: float) -> void:
		var go: bool = h.kit.reload_t <= 0.0 and h.kit.reloads == 0
		if go:
			_to_near()
		h.auto_attack = go)
	h.auto_attack = false
	await _none_left(0.2)
	side = Vector2(1.0, 0.3).normalized()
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
	side = Vector2(0.25, 1.0).normalized()
	h._turn(side)
	h.kit.full_again()
	h.kit.reload_t = 0.0
	_ring([[0, 4.4], [45, 5.0], [90, 4.1], [135, 5.0], [180, 4.3], [225, 5.1], [270, 4.2], [315, 5.0]], 0.6, 2.0)
	await _play(0.5)
	tell.call("the whirl, among eight")
	await _whirls(2.7, 1.25)
	await _none_left(0.25)
	side = us
	h._turn(side)
	h.kit._stands = -1.0
	tell.call("left alone, he crosses his arms, and lets them hang again")
	await _play(0.1)
	h.kit._stands = h.kit._clock
	h.kit._crosses = 0.0
	await _play(4.2)
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_weighs)
	M.get_tree().process_frame.disconnect(_still)


## (the `n` widest open grounds of the floor he is on, none near another: open for six tiles round, nothing standing in it)
func _widest(n: int) -> Array:
	var all := []
	for y in range(6, M.map.h - 6):
		for x in range(6, M.map.w - 6):
			var c := Vector2(x + 0.5, y + 0.5)
			var s := 0.0
			for b in range(-7, 8):
				for a in range(-7, 8):
					var far := Vector2(a, b).length()
					if far <= 7.0:
						s += (1.0 if far <= 5.0 else 0.6) if M.map.open_at(x + a, y + b) else (-3.0 if far <= 4.0 else -0.5)
			for pr in M.map.props:
				var far := Vector2(float(pr["x"]), float(pr["y"])).distance_to(c)
				if far < 6.0:
					s -= 7.0 if far < 4.0 else 3.0
			all.append([s, c])
	all.sort_custom(func(p, q): return p[0] > q[0])
	var took := []
	for q in all:
		if took.size() < n and not took.any(func(t): return t.distance_to(q[1]) < 10.0):
			took.append(q[1])
			print("WIDE %.0f %s" % q)
	return took


## (`--look=1`, `--at=x,y;x,y`: a floor to film on, looked at: its kinds told, the open ground, and he among eight of them, at each place, the whole phone: look_<floor>_<n>.png)
func _look() -> void:
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	print("KINDS %s %s" % [M._arg("floor"), M._monsters._defs.keys()])
	if M._arg("kinds") == "":
		_kinds = M._monsters._defs.keys()
	var spots: Array = [h.world]
	if M._arg("at") != "":
		spots = Array(M._arg("at").split(";")).map(func(q): return Vector2(float(q.get_slice(",", 0)), float(q.get_slice(",", 1))))
	if M._arg("wide") != "":
		spots = _widest(int(M._arg("wide")))
	for n in spots.size():
		_free_all()
		h.world = M._free_near(spots[n])
		h._place()
		h._turn(Vector2(1.0, 0.2).normalized())
		await M._wait(1.5)
		_ring([[0, 3.6], [40, 4.4], [85, 3.4], [130, 4.2], [180, 3.8], [225, 4.4], [270, 3.6], [315, 4.6]], 0.01, 50.0)
		await M._wait(0.8)
		print("AT %d %s" % [n, h.world])
		# (the open ground round him as the picture has it: a row a tile down, a letter a tile to the right; he at the middle, the phone's picture 14 to each side and 13 up and down)
		_mid = h.world
		for d in range(-15, 16):
			var row := ""
			for r in range(-20, 21):
				var p := _pt(float(r), float(d))
				row += "@" if r == 0 and d == 0 else ("." if M.map.open_at(floori(p.x), floori(p.y)) else "#")
			print("GROUND %+03d %s" % [d, row])
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_png("%s/look_%s_%d.png" % [dir, M._arg("floor"), n])
	M.get_tree().process_frame.disconnect(_still)


# --- HE FIGHTS, always on the move ---

## the middle of the ground he fights on; his way over it, point after point; how fast (1: he runs); whether he shoots now
var _mid := Vector2.ZERO
var _path: Array = []
var _haste := 1.0
var _fires := false
var _aims = null
## how near each of them comes, tiles, how fast far off and near, and when it sets out: there it stands, so that they never are one heap; how long each of the fallen has lain
var _halts := {}
## (how long the fallen lie before they go, seconds)
var _lies := 1.1
var _lain := {}
## who comes, in seconds of the film: [when he is called, when he sets out, kind, right, down, his pace further off than seven tiles, and nearer, how near he comes, how many shots he stands, of which (his tap 0,
## the Fan 1, the Dance 2)]; each is called OUT OF THE PICTURE, in one of the square's six ways in, and walks into it (IN THE PICTURE on the log: one who would stand up out of nothing);
## the seconds since the film began; whom the Fan is for
var _due: Array = []
var _clock := -1.0
var _great = null
var _faces: Array = []
const RIGHT := Vector2(0.70711, -0.70711)
const DOWN := Vector2(0.70711, 0.70711)


## So many tiles to the right and down the picture from the middle.
func _pt(r: float, d: float) -> Vector2:
	return _mid + RIGHT * r + DOWN * d


## One of them, wherever he is told to stand up: how fast he comes, how near, how many of the Gunslinger's shots he stands (`of`: his tap 0, the Fan 1, the Dance 2).
func _one_of(k: String, r: float, d: float, pace: float, near_: float, stands_: float, of := 0, told := true) -> Object:
	_kinds = [k]
	var n := foes_.size()
	# (one of the floor's own kinds whom its file lays only with words on: a plain one of it, by the floor's own measure)
	if not M._monsters._plain.has(k):
		var plain: Dictionary = M._monsters.fresh_plain(k)
		if not plain.is_empty():
			M._monsters._plain[k] = plain
	_call(_pt(r, d), pace)
	if foes_.size() == n:
		print("NOT COME: ", k, " at ", _pt(r, d))
		return null
	var m = foes_[-1]
	m.max_life = maxf(1.0, h.avg_hit(of, 1.0) * stands_)
	m.life = m.max_life
	_halts[m] = [near_, pace, pace, 0.0]
	var big := k == "dredger"
	var at: Vector2 = M.get_viewport().get_canvas_transform() * Iso.to_screen(m.world.x, m.world.y)
	if told and M.get_viewport().get_visible_rect().intersects(Rect2(at - (Vector2(60, 120) if big else Vector2(30, 72)), Vector2(120, 126) if big else Vector2(60, 78))):
		print("IN THE PICTURE: %.1f %s at %.1f, %.1f (%d, %d)" % [_clock, k, r, d, at.x, at.y])
	return m


## Every picture: each of them where he may go; who has fallen lies a second and is gone.
func _crowd() -> void:
	var dt: float = M.get_process_delta_time()
	if _clock >= 0.0:
		_clock += dt
	if _clock >= 0.0 and floori(_clock * 2.0) != floori((_clock - dt) * 2.0):
		var off_: Vector2 = h.world - _mid
		var fars: Array = _halts.keys().filter(func(m): return is_instance_valid(m) and not m.dead).map(func(m): return snappedf(m.world.distance_to(h.world), 0.1))
		fars.sort()
		print("HE %.1f at %.1f, %.1f; they %s" % [_clock, off_.dot(RIGHT), off_.dot(DOWN), fars])
	# (his side to and fro within three pictures, but in the whirl: FLICKER on the log)
	_faces.append(h.face)
	if _faces.size() > 4:
		_faces.pop_front()
	if _clock >= 0.0 and _faces.size() == 4 and not h.big.active() and absf(_faces[3].angle_to(_faces[2])) > 0.7 and (absf(_faces[3].angle_to(_faces[1])) < 0.3 or absf(_faces[3].angle_to(_faces[0])) < 0.3):
		print("FLICKER %.2f" % _clock)
	while _clock >= 0.0 and not _due.is_empty() and float(_due[0][0]) <= _clock:
		var q: Array = _due.pop_front()
		var m = _one_of(q[2], q[3], q[4], q[6], q[7], q[8], q[9])
		if m != null:
			_halts[m] = [q[7], q[5], q[6], q[1]]
		if q[9] == 1:
			_great = m
	# (no name over what lies there for a quest)
	if M.quest1115 != null and is_instance_valid(M.quest1115._jar_name):
		M.quest1115._jar_name.visible = false
	for m in _halts.keys():
		if not is_instance_valid(m):
			_halts.erase(m)
			continue
		if not m.dead:
			# (one who would stand before him, nearer to us, keeps a good step further off; one he runs at gives way: he is always seen whole)
			var off: Vector2 = m.world - h.world
			var far := off.length()
			var keeps: float = float(_halts[m][0]) + 1.3 * clampf(off.normalized().dot(DOWN), 0.0, 1.0)
			# (three ways: he comes on, his steps as quick as his way; he stands and looks, his feet still, till it is well further again; he gives way, stepping back)
			var back: bool = far < keeps - 0.4
			var stands: bool = not back and (_clock < float(_halts[m][3]) or far <= keeps + (0.6 if m.def["ranged"] else 0.0))
			m.def["ranged"] = stands
			m.def["keepMax"] = 99.0
			m.speed = 0.0 if stands or back else float(_halts[m][1 if far > 7.0 else 2])
			if m.speed > 0.0 and m.state == "chase":
				m._anim_t += dt * clampf(m.speed / maxf(0.1, float(m.def["speed"])) - 1.0, 0.0, 1.3)
			if back and far > 0.05:
				var to: Vector2 = m.world + off / far * minf(keeps - 0.4 - far, dt * 3.6)
				if M.map.open_at(floori(to.x), floori(to.y)):
					m.world = to
			continue
		_lain[m] = float(_lain.get(m, 0.0)) + dt
		if float(_lain[m]) > _lies:
			m.modulate.a = clampf(1.0 - (float(_lain[m]) - _lies) / 0.35, 0.0, 1.0)
		if float(_lain[m]) > _lies + 0.4:
			_halts.erase(m)
			_lain.erase(m)
			foes_.erase(m)
			M._monsters.list.erase(m)
			m.queue_free()


## Every picture: on along his way; and if he shoots, at the nearest, standing for it as the game has it.
func _hand(_t := 0.0) -> void:
	while not _path.is_empty() and h.world.distance_to(_path[0]) < 0.3:
		_path.pop_front()
	h.auto_dir = Vector2.ZERO
	if not _path.is_empty():
		var d: Vector2 = Iso.to_screen(_path[0].x, _path[0].y) - Iso.to_screen(h.world.x, h.world.y)
		h.auto_dir = d.normalized() * _haste
	# (one of them for the whole of a shot, and he looks at him till it is spent: the nearest anew each picture, and he looked to and fro between two that were as near)
	if _fires and h.kit.reload_t <= 0.0:
		if not is_instance_valid(_aims) or _aims.dead:
			_aims = _nearest() if _aims == null else _aims
		if is_instance_valid(_aims) and h.world.distance_to(_aims.world) > 0.1:
			h._turn((_aims.world - h.world).normalized())
			h.touch_aim = {0: _aims.world}
			h.auto_attack = not _aims.dead


func _runs(secs: float, way: Array, fires := false) -> void:
	_path = way
	_fires = fires
	_aims = null
	await _play(secs, _hand)
	_fires = false
	h.touch_aim = {}


## He dances `secs` long, along `way`.
func _dances(secs: float, way: Array, after: float) -> void:
	h.aim_hold.start(h.face, "test")
	_path = way
	await _play(secs, func(t: float) -> void:
		if t > 0.3:
			_hand()
		else:
			h.auto_dir = Vector2.ZERO)
	h.aim_hold.let_go()
	h.auto_dir = Vector2.ZERO
	await _play(after)
	h.aim_hold.clear()
	_clear_waits()


func _fan_at(m) -> void:
	await _play(0.9, func(t: float) -> void:
		h.touch_aim = {1: m.world} if is_instance_valid(m) and not m.dead else {}
		h.auto_dir = Vector2.ZERO
		if t < 0.1 and is_instance_valid(m):
			h._turn((m.world - h.world).normalized())
		h.auto_whirl = t > 0.05 and t < 0.2 and h.kit.attack.is_empty())
	h.auto_whirl = false
	h.touch_aim = {}


func _fight(tell: Callable) -> void:
	preload("res://scripts/hud.gd").FILM_CLEAR = true
	_mid = h.world
	leans = Vector2.ZERO
	M.get_tree().process_frame.connect(_crowd)
	# (each kind's pictures fetched before, far away from him: in a film nobody is a shade without a body for his first picture)
	h.world = _pt(9.0, 12.0)
	for q in [["rat", -12.0], ["dredger", -13.0], ["scribe", -14.0], ["hushed", -10.0], ["hushed", -11.0], ["hushed", -9.5]]:
		_one_of(q[0], q[1], -14.0 if q[1] < -10.0 else -12.0, 0.0, 99.0, 1.0, 0, false)
	await M._wait(1.2)
	_free_all()
	_halts = {}
	# HE COMES IN out of the lamplight, near
	h.world = _pt(-9.0, 0.2)
	h._place()
	h._turn(RIGHT)
	h._cam.zoom = Vector2.ONE * 2.0
	_haste = 0.3
	await _runs(0.5, [_pt(-2.0, 1.4)])
	tell.call("begin: he comes in")
	_clock = 0.0
	await _runs(1.4, [_pt(-2.0, 1.4)])
	h._cam.zoom = Vector2.ONE
	_haste = 1.0
	# WHO COMES, and when (nobody stands up out of nothing: those of the first moment stood there when the picture jumps from near to whole; the others walk in from outside it)
	for q in [["rat", -0.8, -3.2, 2.4, 2.6], ["hushed", 1.0, 2.6, 1.6, 3.4], ["rat", 2.6, 5.0, 2.6, 2.8], ["scribe", 3.8, -1.6, 1.2, 4.4], ["rat", 5.0, 1.0, 2.8, 2.6], ["hushed", 5.6, -4.6, 1.8, 3.2], ["hushed", 6.8, 3.8, 2.0, 3.0], ["rat", 9.5, 7.5, 2.7, 1.7], ["rat", 9.2, 8.8, 2.7, 1.8]]:
		_one_of(q[0], q[1], q[2], q[3], q[4], 0.8, 0, false)
	_due = [
		# (for the Fan)
		[3.4, 3.4, "dredger", 11.0, -2.2, 2.0, 2.0, 2.6, 3.4, 1],
		# (round his first Dance)
		[5.0, 5.0, "hushed", 11.0, 1.5, 1.8, 1.8, 3.2, 1.0, 2], [5.2, 5.2, "dredger", 11.5, -4.5, 1.9, 1.9, 3.6, 1.5, 2], [5.5, 5.5, "rat", 11.5, 8.0, 2.6, 2.6, 2.8, 1.0, 2], [5.6, 5.6, "hushed", -4.0, -11.0, 2.5, 2.2, 3.2, 1.0, 2],
		[6.2, 6.2, "rat", -8.0, -11.0, 3.4, 3.0, 2.8, 1.0, 2],
		# (for the taps on the run)
		[8.4, 8.4, "scribe", 15.0, -5.0, 2.4, 1.7, 4.4, 0.8, 0], [8.5, 8.5, "rat", 14.0, 8.0, 3.4, 2.8, 2.8, 0.8, 0], [9.3, 9.3, "rat", -15.6, 0.3, 3.6, 3.2, 2.8, 0.8, 0], [10.6, 10.6, "hushed", -13.6, 1.5, 3.1, 2.3, 3.2, 0.8, 0],
		# (round his second)
		[9.0, 10.8, "dredger", 14.0, -6.0, 2.7, 2.1, 3.6, 1.8, 2], [9.0, 11.6, "hushed", 14.6, -5.0, 3.1, 2.3, 3.4, 1.2, 2], [9.0, 11.4, "rat", 13.6, 8.5, 4.4, 3.2, 2.9, 1.2, 2], [9.0, 11.2, "hushed", 14.4, 7.6, 3.1, 2.3, 3.3, 1.2, 2],
		[10.6, 10.6, "hushed", -11.5, -14.2, 3.1, 2.3, 3.2, 1.2, 2], [10.6, 10.6, "scribe", 1.0, -14.4, 2.9, 1.9, 4.2, 1.2, 2], [11.0, 11.0, "rat", 3.0, -14.3, 4.4, 3.2, 2.9, 1.2, 2], [11.2, 11.2, "hushed", -13.6, -1.6, 3.1, 2.3, 3.4, 1.2, 2],
		[12.4, 12.4, "scribe", -1.0, 14.0, 3.2, 2.2, 3.6, 1.2, 2],
		# (round the whole one, the last of them as it ends)
		[14.0, 14.8, "dredger", 14.6, -5.0, 2.7, 2.1, 3.8, 1.8, 2], [14.0, 15.2, "hushed", 14.0, -6.0, 3.1, 2.3, 3.3, 1.3, 2], [14.0, 14.7, "scribe", 13.6, 8.2, 3.0, 1.9, 4.2, 1.3, 2], [14.0, 15.6, "rat", 14.0, 7.5, 4.4, 3.2, 3.0, 1.3, 2],
		[14.0, 14.5, "scribe", 0.5, -14.9, 3.0, 1.9, 4.2, 1.3, 2], [14.0, 14.7, "hushed", 4.4, -14.8, 3.1, 2.3, 3.4, 1.3, 2], [14.0, 15.6, "hushed", 2.4, -15.0, 3.1, 2.3, 3.0, 1.3, 2], [14.0, 14.0, "hushed", -13.0, -14.8, 3.2, 2.3, 3.4, 1.3, 2],
		[15.4, 15.4, "dredger", -15.4, 0.2, 2.9, 2.2, 3.8, 1.0, 2], [15.7, 15.7, "hushed", -14.4, 1.4, 3.1, 2.3, 3.4, 1.3, 2], [16.4, 16.4, "rat", -13.0, -3.0, 4.4, 3.2, 3.0, 1.3, 2], [16.8, 16.8, "hushed", -1.0, 14.4, 3.2, 2.3, 3.2, 1.3, 2],
		# (this scribe is the last of all: he turns to us for him)
		[17.2, 17.2, "scribe", 0.0, 15.2, 3.2, 2.4, 3.8, 0.7, 2], [17.8, 17.8, "rat", 1.0, -15.4, 4.6, 3.4, 3.0, 0.9, 2], [18.4, 18.4, "rat", 3.0, -14.9, 4.6, 3.4, 3.0, 0.9, 2]]
	_due.sort_custom(func(a, b): return a[0] < b[0])
	# SIX TAPS, on the move, at what comes from the right; the reload on the run, and its ring among those at his heels
	tell.call("six taps and the reload")
	# (one shot, a few steps, one shot: he never stands)
	for q in [[-5.4, -2.4], [-7.0, -1.2], [-6.4, 1.2], [-7.0, 3.0], [-5.0, 4.4], [-3.4, 5.6]]:
		await _runs(0.33, [_pt(q[0], q[1])])
		await _runs(0.43, [], true)
	if M._arg("heroesfirst") == "1":
		# (THE HEROES FIRST: he stands for it, near, so that the cylinder over his head is seen to whirl and to fill, one chamber after the other; and comes away running)
		tell.call("the reload, near")
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {}
		await _play(0.1, func(_t: float) -> void: h._turn(Vector2(1, 0)))
		h._cam.zoom = Vector2.ONE * 2.0
		leans = Vector2(0, -56)
		await _play(1.55, func(_t: float) -> void: h._turn(Vector2(1, 0)))
		leans = Vector2.ZERO
		h._cam.zoom = Vector2.ONE
		await _runs(0.5, [_pt(-2.4, 1.4)])
	else:
		await _runs(1.4, [_pt(-1.0, 4.2), _pt(0.4, 1.0), _pt(-2.4, -1.4), _pt(-5.0, -1.6)])
	# THE FAN, at the great one
	tell.call("the Fan")
	await _runs(0.3, [_pt(-5.4, -0.4)])
	await _fan_at(_great)
	await _runs(0.35, [_pt(-2.6, 0.8)])
	# THE ROLL
	tell.call("the roll")
	h.auto_roll = _pt(0.4, 1.4)
	await _play(0.45)
	# THE DANCE, a short one
	tell.call("the Dance, one second")
	await _dances(1.3, [_pt(2.2, 0.4)], 0.4)
	tell.call("taps on the run")
	for q in [[0.8, -1.8], [-1.0, -2.6], [-2.8, -1.0], [-3.2, 1.0]]:
		await _runs(0.3, [_pt(q[0], q[1])])
		await _runs(0.43, [], true)
	if M._arg("heroesfirst") == "1":
		tell.call("and the reload on the run")
		for q in [[-1.6, 2.2], [0.6, 2.0]]:
			await _runs(0.3, [_pt(q[0], q[1])])
			await _runs(0.43, [], true)
		await _runs(1.3, [_pt(1.6, 0.0), _pt(-1.2, -1.6), _pt(-2.4, 0.6)])
	# THE DANCE, two seconds
	tell.call("the Dance, two seconds")
	await _runs(0.25, [_pt(-2.0, 1.4)])
	await _dances(2.3, [_pt(-0.4, 2.0), _pt(2.4, 1.0), _pt(3.2, -1.0)], 0.4)
	await _runs(0.45, [_pt(1.0, -0.6)])
	# THE DANCE, whole
	tell.call("the Dance, whole")
	await _dances(3.3, [_pt(-2.2, 0.4), _pt(-1.0, 2.6), _pt(2.0, 2.0), _pt(2.6, -0.6), _pt(0.4, -1.0)], 0.65)
	# AND THE LAST OF THEM
	tell.call("the last of them")
	await _runs(0.3, [_pt(-0.6, -0.4)])
	await _runs(0.7, [], true)
	_haste = 0.3
	await _runs(0.9, [_pt(5.0, 2.6)])
	tell.call("end")
	print("SOUNDS ", JSON.stringify(h.sfx.told))
	h.sfx.told = null
	M.get_tree().process_frame.disconnect(_crowd)
	M.get_tree().process_frame.disconnect(_still)
