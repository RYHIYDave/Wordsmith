## THE FIRST LOOK AT A HERO DRAWN NEW, for every pair (`--only=firstfilm`, with --write-movie; tools/first/film.sh makes the film NOW and NEW and the pictures of one beside the other):
## in the real game, the same hand, the same crowd, the same place each time, nothing on the glass: he runs in, goes through the chain in a crowd, runs on to a large one, goes through it
## again, and stands two seconds. Everything that is left to chance is drawn from one seed, so that two runs of it are the same but for his pictures.
##   --of=<hero>  --floor=floor4  --spot=x,y (else it finds free ground)  --kinds=skeleton  --large=golem (none: no large one)  --far=1 (he strikes from three and a half tiles)
##   --spots=<n>: no film, the n best free places of the level pictured, to choose one by eye (LAYING in tools/first/game.sh keeps the level the same)
##   --plan=three (another film: the chain three times in a crowd that closes in on him, to the front right, to the front left and away from us, the very last blow for the large one; `--tough=1`: that one stands it)
##   --words=fire,power laid before his plain blow   --taps=3 how many blows his chain has   --stills=1 (instead of the film: <shots>/stand.png, run_<n>.png, peak_<n>.png, whole)
##   FILM <second> <what> and ENDS on the log.
extends "res://scripts/film_twelve.gd"

const First := preload("res://scripts/first/first.gd")
## (how wide he strikes from: tiles to the one he goes for)
var reach := 1.8
## (how many blows his chain has)
var chain := 3


func _still() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	h.bar_off = true
	h.set_meta("no_bar", true)
	h.fx.city3.marks.clear()
	h.life = h.max_life
	h.mana = h.max_mana
	h.lean = Vector2.ZERO
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead:
			if m._over != null:
				m._over.visible = false
			m._cd = 1e9
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120:
			n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()


## A way on the floor as a way on the screen (hero.gd auto_dir).
func _on_screen(v: Vector2) -> Vector2:
	return Vector2((v.x - v.y) * 32.0, (v.x + v.y) * 16.0).normalized()


func _comes(kind: String, at: Vector2, life: float, pace: float):
	var p: Vector2 = M._free_near(at)
	var m = M._monsters.call_up(kind, p, 900 + _n, (h.world - p).normalized())
	_n += 1
	if m == null:
		return null
	m.seen = true
	m.state = "chase"
	m.max_life = h.avg_hit(0, 1.0) * life
	m.life = m.max_life
	m.speed = pace
	m._cd = 1e9
	m.def = m.def.duplicate()
	m.def["ranged"] = false
	m.def["range"] = 1.1
	foes_.append(m)
	return m


## He goes at the nearest, `last` only when nobody else is left, and strikes as soon as he is near enough, `blows` times, then stops. True when he has.
func _hand(blows: int, last = null) -> bool:
	var m = null
	for o in foes_:
		if is_instance_valid(o) and not o.dead and o != last and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	if m == null and last != null and is_instance_valid(last) and not last.dead:
		m = last
	if _blows >= blows:
		h.auto_dir = Vector2.ZERO
		h.touch_aim = {}
		return true
	if m == null:
		h.auto_dir = _on_screen(-side)
		return false
	var off: Vector2 = m.world - h.world
	h.touch_aim = {0: m.world}
	var r: float = reach + float(m.def.get("radius", 0.3)) - 0.3
	# (in the middle of a chain he stays in it for one who is just coming into reach, as any hand would: a step would begin the chain anew)
	if _blows % maxi(1, chain) != 0:
		r += 0.4
	var busy: bool = h._act != "" if h.kit == null else not h.kit.windup.is_empty()
	if off.length() > r and not busy:
		h.auto_dir = _on_screen(off)
	else:
		h.auto_dir = Vector2.ZERO
		if off.length() <= r + 0.7:
			h.auto_attack = true
	return false


## How many blows he has begun: the Warrior's by when the last began, everybody else's by his wait set anew (heroes/kit.gd swing_t).
var _blows := 0
var _mark := -100.0


func _count() -> void:
	if h.kit == null:
		if h._last_swing > _mark and h._last_swing > 0.0:
			_blows += 1 if _mark > -99.0 or h._act != "" else 0
		_mark = h._last_swing
	else:
		if h.kit.swing_t > _mark + 0.05:
			_blows += 1
		_mark = h.kit.swing_t


## (looked at, not filmed: `--every=<n>` saves each n-th picture, and only those are drawn)
func _play(secs: float, what_: Callable = Callable()) -> void:
	var every := int(M._arg("every"))
	if every <= 0:
		await super(secs, what_)
		return
	var t := 0.0
	while t < secs:
		if what_.is_valid():
			what_.call(t)
		var now_ := _drawn % every == 0
		RenderingServer.render_loop_enabled = now_
		await M.get_tree().process_frame
		if now_:
			await RenderingServer.frame_post_draw
			M.get_viewport().get_texture().get_image().save_png("%s/%s_%03d.png" % [dir, who, _drawn])
		_drawn += 1
		t += M.get_process_delta_time()
	RenderingServer.render_loop_enabled = true


var _drawn := 0


## The same, till `what_` says it is enough (or `secs` are gone).
func _play_till(secs: float, what_: Callable) -> void:
	var end := {"is": false}
	var t := 0.0
	while t < secs and not end["is"]:
		await _play(0.001, func(_t: float) -> void: end["is"] = what_.call(t))
		t += M.get_process_delta_time()


func _shot(name_: String) -> void:
	await RenderingServer.frame_post_draw
	M.get_viewport().get_texture().get_image().save_png("%s/%s.png" % [dir, name_])


func run(main, hero, d: String) -> void:
	seed(20261227)
	# (nothing is drawn till he stands ready: it would be thrown away. It wants --fixed-fps, as every film has)
	RenderingServer.render_loop_enabled = false
	await start(main, hero, d)
	M.go_to(M._arg("floor") if M._arg("floor") != "" else "floor4", "start")
	await M._wait(1.4)
	if M.sight != null:
		M.sight.see_all()
	T.on = true
	T.set_mode("auto")
	M._hud._lesson_told = true
	M.trial = 1
	M._hud.lesson_t = -1.0
	M.loot.words = {}
	who = M._arg("of") if M._arg("of") != "" else "warrior"
	var small: Array = Array(M._arg("kinds").split(",")) if M._arg("kinds") != "" else ["skeleton"]
	var large: String = M._arg("large") if M._arg("large") != "" else "golem"
	var taps: int = int(M._arg("taps")) if M._arg("taps") != "" else 3
	chain = taps
	if M._arg("far") == "1":
		reach = 3.4
	# (he comes from the left and goes to the right, a little toward the eye: his great shoulder and the blade's side are seen)
	side = Vector2(0.94, -0.34).normalized() if M._arg("way") == "" else Vector2(float(M._arg("way").get_slice(",", 0)), float(M._arg("way").get_slice(",", 1))).normalized()
	for m in M._monsters.list.duplicate():
		if is_instance_valid(m):
			M._monsters.list.erase(m)
			m.queue_free()
	if M._arg("spots") != "":
		h.unhurt = true
		RenderingServer.render_loop_enabled = true
		await _look_round(int(M._arg("spots")))
		M.get_tree().quit()
		return
	var room := _place()
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	var black := ColorRect.new()
	black.color = Color.BLACK
	black.size = Vector2(4000, 4000)
	layer.add_child(black)
	await ready(who, ["greatsword"] if who == "warrior" else [])
	M._kit_look()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	# (`--words=fire`: laid before his plain blow, to see what they do to it)
	if M._arg("words") != "":
		h.loadout.set_level(20, true)
	for w in M._arg("words").split(",", false):
		print("WORD %s: %s" % [w, h.loadout.put(0, "front", w)])
	h.talents_changed()
	h.arm()
	M.loot.points = 0
	M._touch.set_process(false)
	h.unhurt = true
	foes_ = []
	_falls = {}
	h.world = room
	h._place()
	h._turn(side)
	await M._wait(5.0)
	M.get_tree().process_frame.connect(_still)
	h.fx.kit.clear()
	h.fx.clear()
	# (a blow that holds the picture holds it for as many pictures of the film as it says, however slowly they are drawn here)
	h.fx.film_step = 1.0 / 30.0
	RenderingServer.render_loop_enabled = true
	seed(20261227)
	print("FIRST on=%s shown=%s taller=%.1f" % [First.on(h.cls), h.first != null, h.taller()])
	var f0 := Engine.get_process_frames()
	# THE CROWD: three small ones come at him, two more behind them, and the large one last: a blow for each. (Every one of them falls at a blow, so that the film shows blows, not a siege.)
	var P := side.orthogonal()
	var many: bool = M._arg("stills") == "1"
	if M._arg("plan") == "three":
		await _three(small, large, room, taps, black, f0)
		return
	# (each comes near enough in the time of one blow, so that he need not step between two of a chain: 0.95 tiles behind the other at this pace)
	for q in [[6.2, 0.3, 0.6], [7.1, -0.55, 0.6], [8.75, 0.3, 0.6], [9.7, 1.3, 0.45], [9.9, -0.5, 0.45], [10.0, 0.5, 0.45], [10.3, -1.2, 0.45], [10.7, 1.8, 0.5], [10.9, -0.2, 0.45]] if many else \
			[[6.2, -0.35, 0.6], [7.1, 0.4, 0.6], [8.0, -0.4, 0.6], [10.0, 0.35, 0.6], [10.9, -0.35, 0.6]]:
		_comes(small[_n % small.size()], room + side * float(q[0]) + P * float(q[1]), 0.4, float(q[2]))
	var big_ = null
	if large != "none":
		big_ = _comes(large, room + side * (11.7 if many else 12.1) + P * (0.5 if many else 0.0), 0.4, 0.5 if many else 0.6)
	await M._wait(0.1)
	if M._arg("stills") == "1":
		await _stills(black, taps)
		M.get_tree().quit()
		return
	black.visible = false
	# (every sound of it written down: <shots>/sounds.json)
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, who])
	# he runs in ...
	_mark = h._last_swing if h.kit == null else h.kit.swing_t
	_blows = 0
	var over := {"t": -1.0}
	await _play_till(14.0, func(t: float) -> bool:
		_count()
		if _hand(taps * 2, big_) and float(over["t"]) < 0.0:
			over["t"] = t
		return float(over["t"]) >= 0.0 and t > float(over["t"]) + 0.4)
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false
	# ... and he stands, two seconds
	await _play(2.1)
	print("ENDS %s %.2f blows=%d" % [who, (Engine.get_process_frames() - f0) / 30.0, _blows])
	print("FILM %.2f end" % ((Engine.get_process_frames() - f0) / 30.0))
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


## THE CHAIN THREE TIMES, each another way: to the front right, to the front left, away from us (up the picture to the right: there one sees what he holds). They stand round him in rows and close in, a
## row to a blow, and each row waits its turn; the very last is the large one. Every one of them falls at a blow.
const THREE_WAYS := [Vector2(1, 0), Vector2(0, 1), Vector2(0, -1)]
const BEHIND := 0.95
## (how far off a row stands as a blow for it begins: he steps a third of a tile into it)
const MEETS := 2.15
var _rows: Array = []


func _three(small: Array, large: String, room: Vector2, taps: int, black: ColorRect, f0: int) -> void:
	var from := [room, room + Vector2(3.6, 0.0), room + Vector2(3.6, 2.6)]
	for c in 3:
		var d: Vector2 = THREE_WAYS[c]
		var by := d.orthogonal()
		for k in taps:
			var last: bool = c == 2 and k == taps - 1 and large != "none"
			# (a plain blow fells one: one stands in each row, a little to this side or that of the last)
			var out := (4.4 if c == 0 else 4.6 + 0.35 * c) + BEHIND * k
			var m = _comes(large if last else small[_n % small.size()], from[c] + d * out + by * (0.0 if k == taps - 1 else [-0.3, 0.35][k % 2]), 9.0 if last and M._arg("tough") == "1" else 0.4, 0.2)
			if m != null:
				_rows.append({"m": m, "c": c, "k": k})
	await M._wait(0.1)
	black.visible = false
	var heard = load("res://scripts/sfx_log.gd").put_on(M, func() -> float: return (Engine.get_process_frames() - f0) / 30.0)
	print("FILM %.2f %s" % [(Engine.get_process_frames() - f0) / 30.0, who])
	for c in 3:
		_mark = h._last_swing if h.kit == null else h.kit.swing_t
		_blows = 0
		var over := {"t": -1.0}
		await _play_till(8.0, func(t: float) -> bool:
			_count()
			_close_in(c, taps)
			if _goes_at(c, taps) and float(over["t"]) < 0.0:
				over["t"] = t
			return float(over["t"]) >= 0.0 and t > float(over["t"]) + (0.98 if c < 2 else 1.0))
		h.auto_attack = false
		print("ENDS chain %d at %.2f blows=%d" % [c + 1, (Engine.get_process_frames() - f0) / 30.0, _blows])
	h.auto_dir = Vector2.ZERO
	await _play(1.5)
	print("FILM %.2f end" % ((Engine.get_process_frames() - f0) / 30.0))
	heard.write(dir + "/sounds.json")
	black.visible = true
	await M._wait(0.2)
	M.get_tree().quit()


## Those whose turn it is come on, a row behind the other, each to where his blade's outer half meets it; the rest keep their distance, coming slowly.
func _close_in(c: int, taps: int) -> void:
	# (which row the blow after this one is for)
	var next := _blows if h._act == "" or h._act_t > 0.36 else maxi(0, _blows - 1)
	for q in _rows:
		var m = q["m"]
		if not is_instance_valid(m) or m.dead:
			continue
		var off: float = m.world.distance_to(h.world)
		var k := int(q["k"])
		if int(q["c"]) == c:
			m.speed = 1.3 if off > MEETS + BEHIND * maxi(0, k - mini(next, taps - 1)) else 0.0
		else:
			m.speed = 0.3 if int(q["c"]) > c and off > 3.5 + BEHIND * k else 0.0


## He goes at the nearest of row after row of the ones of chain `c` and strikes as soon as he is near enough; true once he has struck `taps` times.
func _goes_at(c: int, taps: int) -> bool:
	h.auto_dir = Vector2.ZERO
	if _blows >= taps:
		h.touch_aim = {}
		h.auto_attack = false
		return true
	var m = null
	for q in _rows:
		var o = q["m"]
		if int(q["c"]) == c and is_instance_valid(o) and not o.dead and (m == null or o.world.distance_to(h.world) < m.world.distance_to(h.world)):
			m = o
	if m == null:
		return false
	# (he strikes the way of the chain, the row's middle, not at this one or that one of it)
	var off: Vector2 = m.world - h.world
	var way: Vector2 = THREE_WAYS[c]
	h.touch_aim = {0: h.world + way * maxf(0.8, off.dot(way))}
	var r: float = MEETS + 0.12 + (0.5 if _blows > 0 else 0.0)
	var busy: bool = h._act != "" if h.kit == null else not h.kit.windup.is_empty()
	if off.dot(way) > r and not busy:
		h.auto_dir = _on_screen(way)
	elif off.dot(way) <= r + 0.7:
		h.auto_attack = true
	return false


## The pictures behind the first look: he stands; he runs; the last blow of his chain, every picture round its peak.
func _stills(black: ColorRect, taps: int) -> void:
	black.visible = false
	h._turn(side)
	await _play(1.0)
	await _shot("stand")
	h.auto_dir = _on_screen(side)
	await _play(0.7)
	for i in 15:
		await _shot("run_%02d" % i)
		await M.get_tree().process_frame
	h.auto_dir = Vector2.ZERO
	_mark = h._last_swing if h.kit == null else h.kit.swing_t
	_blows = 0
	var t := 0.0
	var shot := 0
	while t < 7.0 and shot < 14:
		_count()
		_hand(taps)
		if _blows == taps and h._clock - (h._last_swing if h.kit == null else h._clock - 1.0) > 0.2:
			await _shot("peak_%02d" % shot)
			shot += 1
		await M.get_tree().process_frame
		t += M.get_process_delta_time()
	print("STILLS blows=%d shots=%d" % [_blows, shot])
