## THE SIX IN THE CROWD, FILMED (`--only=heroes6 --part=crowdfilm --who=<id> --floors=6 --seeds=1 --hordes=1 --placesanew=all`, with --write-movie; tools/six_crowd_film.sh):
## a real crowd of the floor (horde.gd), the level select's hero for it, nobody helped: what strikes him strikes him, and the bar over his head says so. The picture is bare.
##   the Assassin: played for the eye (`_assassin`): stabs till the count is full, the chain, the roll, nine knives, the second chain, quiet.
##   anybody else, or `--plain=1`: ten seconds of the check's own hand.
## `--size=50` how many in all, `--most=50` how many at once, `--shape=ring`, `--spot=x,y`, `--spots=<n>` pictures of places to choose from. FILM <second> <what> on the log.
extends "res://scripts/check_six_crowd.gd"

const SfxLog := preload("res://scripts/sfx_log.gd")
const US := Vector2(0.7071, 0.7071)
var zoom := 1.0
var lean_ := Vector2.ZERO
var _lean := Vector2.ZERO
var f0 := 0
var ears
var _black: ColorRect
var _t_end := 1e9


func _told(s: String) -> void:
	var up: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise").size()
	print("FILM %.2f %s (life %d%%, %d stand, %d fell)" % [_sec(), s, roundi(100.0 * h.life / h.max_life), up, int(crowd["fell"])])


func _sec() -> float:
	return (Engine.get_process_frames() - f0) / 30.0


func _bare() -> void:
	h.fx.floaters.clear()
	h.fx._text.visible = false
	for n in M.get_children():
		if n is CanvasLayer and n.layer < 120 and not (M._veil != null and n == M._veil.get_parent()):
			n.visible = false
	for n in ["_hud", "_mini", "_touch"]:
		var o = M.get(n)
		if o != null and is_instance_valid(o) and "visible" in o:
			o.visible = false
	for m in M._monsters.list:
		if is_instance_valid(m) and not m.dead and m.get("_over") != null and is_instance_valid(m._over):
			m._over.visible = false
	for q in M.loot._drops:
		if is_instance_valid(q["node"]):
			q["node"].queue_free()
	M.loot._drops.clear()
	M.loot.offer = ""
	if h.roll != null:
		h.roll.rings = []
	_lean = _lean.lerp(lean_, 1.0 - exp(-minf(0.05, M.get_process_delta_time()) * 3.0))
	h.look_zoom_want = zoom
	h.lean = _lean


func _packs(c: String, f: int, sd: int, _name: String) -> void:
	var mgr = M._monsters
	var H = mgr.horde
	if M.sight != null:
		M.sight.see_all()
	for i in 3:
		for s_ in ["front", "behind"]:
			for j in h.loadout.slots(i, s_).size():
				h.loadout.take(i, s_, j)
	M._kit_look()
	for m in mgr.list.duplicate():
		mgr.take_off(m)
	if M._arg("spots") != "":
		await _look_round(int(M._arg("spots")))
		return
	crowd = H.crowds[-1]
	for o in H.crowds:
		o["state"] = "done"
	var at: Vector2 = crowd["at"]
	if M._arg("spot") != "":
		at = Vector2(float(M._arg("spot").get_slice(",", 0)), float(M._arg("spot").get_slice(",", 1)))
	crowd["at"] = at
	crowd["most"] = int(M._arg("most")) if M._arg("most") != "" else 50
	crowd["size"] = int(M._arg("size")) if M._arg("size") != "" else 50
	crowd["shape"] = str(M._arg("shape")) if M._arg("shape") != "" else str(crowd["shape"])
	H._figure(crowd["kind"])
	H._cut_ahead(crowd["kind"])
	# (nothing of the floor's own breaks open in the picture)
	if h.props != null:
		h.props.set_process(false)
	h.props = null
	h.world = at
	h._place()
	h._turn(US)
	var layer := CanvasLayer.new()
	layer.layer = 120
	M.add_child(layer)
	_black = ColorRect.new()
	_black.color = Color.BLACK
	_black.size = Vector2(4000, 4000)
	layer.add_child(_black)
	h.look_zoom = 2.3
	zoom = 2.3
	M.get_tree().process_frame.connect(_bare)
	await M._wait(3.0)
	h.unhurt = false
	h.practice = false
	h.life = h.max_life
	h.barrier = h.max_barrier
	h.mana = h.max_mana
	M.loot.potions = M.loot.POTIONS
	seed(9000 + 100 * f + sd)
	H.dice.seed = 77 * f + sd
	print("SOUNDS FROM %d" % Engine.get_process_frames())
	ears = SfxLog.put_on(M, func() -> int: return Engine.get_process_frames())
	await M._wait(0.3)
	f0 = Engine.get_process_frames()
	print("FILM FROM %d" % f0)
	_black.visible = false
	_told("stands")
	if c == "assassin" and M._arg("plain") == "":
		await _assassin(H)
	else:
		await _plainly(H, f)
	if not _cut:
		_told("ends")
		print("FILM TO %d" % Engine.get_process_frames())
	print("FILM CHAINS %s" % str(h.kit.told_chains() if h.kit != null and h.kit.has_method("told_chains") else []))
	_black.visible = true
	ears.write(dir + "/heard.json")
	M.get_tree().process_frame.disconnect(_bare)


func _look_round(n: int) -> void:
	var all: Array = []
	for y in range(5, M.map.h - 5, 2):
		for x in range(5, M.map.w - 5, 2):
			var p := Vector2(x + 0.5, y + 0.5)
			if M.map.open_at(x, y):
				all.append([M._monsters.horde._open(p), p])
	all.sort_custom(func(p, q): return p[0] > q[0])
	var took: Array = []
	M.get_tree().process_frame.connect(_bare)
	for q in all:
		if took.size() >= n:
			break
		if took.any(func(t): return t.distance_to(q[1]) < 8.0):
			continue
		took.append(q[1])
		h.world = q[1]
		h._place()
		h._turn(US)
		await M._wait(0.8)
		await RenderingServer.frame_post_draw
		M.get_viewport().get_texture().get_image().save_jpg("%s/spot_%02d_%d_%d.jpg" % [dir, took.size(), q[1].x, q[1].y], 0.9)
	M.get_tree().process_frame.disconnect(_bare)


# --- anybody, plainly ---

func _plainly(H, f: int) -> void:
	zoom = 1.0
	crowd["state"] = "wait"
	H._begin(crowd, h)
	_t_end = _sec() + 10.0
	await _play(f, 1.0)


func _done() -> bool:
	# (the hand lets him stand for some seconds once it is done: the film is cut before that)
	if _sec() >= _t_end and not _cut:
		_cut = true
		_told("ends")
		print("FILM TO %d" % Engine.get_process_frames())
	return _cut or super()


var _cut := false


# --- the Assassin, for the eye ---

func _awake_near(r: float) -> Array:
	return M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead and m.state != "rise" and m.state != "sleep" and m.world.distance_to(h.world) < r and not h.kit.is_cut(m))


func _near():
	var best = null
	for m in _awake_near(12.0):
		if best == null or m.world.distance_to(h.world) < best.world.distance_to(h.world):
			best = m
	return best


func _most_marks() -> int:
	var k := 0
	for id in h.kit.marks:
		k = maxi(k, int(h.kit.marks[id]["n"]))
	return k


## The way the crowd is thickest, from him.
func _thick() -> Vector2:
	var sum := Vector2.ZERO
	for m in _awake_near(7.0):
		sum += (m.world - h.world).normalized()
	return sum.normalized() if sum.length() > 0.1 else h.face


func _wait(secs: float, each := Callable()) -> void:
	var t := 0.0
	while t < secs:
		if each.is_valid():
			each.call(t)
		await M.get_tree().process_frame
		t += 1.0 / 30.0


## Stabs at the nearest, a step toward it where it is out of reach, till somebody has `full` marks or the time is up.
func _stabs(full: int, secs: float) -> void:
	var t := 0.0
	while t < secs and _most_marks() < full:
		var m = _near()
		h.auto_dir = Vector2.ZERO
		h.auto_attack = false
		if m != null:
			var to: Vector2 = m.world - h.world
			h.touch_aim = {0: m.world, 1: m.world}
			if to.length() > 3.4:
				# (still, then sudden: he lets them come)
				h._turn(to.normalized())
			elif to.length() > 1.9:
				h.auto_dir = Iso.to_screen(to.x, to.y).normalized() * 0.8
			else:
				h.auto_attack = true
				if h.kit.attack.is_empty() and h.kit.windup.is_empty():
					h._turn(to.normalized())
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	h.auto_dir = Vector2.ZERO
	h.auto_attack = false


func _chain_now() -> void:
	var way := _thick()
	h.touch_aim = {0: h.world + way * 3.0, 1: h.world + way * 3.0}
	h.auto_whirl = true
	await M.get_tree().process_frame
	h.auto_whirl = false
	h.touch_aim = {}
	var t := 0.0
	while t < 0.3 and h.kit.move.is_empty():
		await M.get_tree().process_frame
		t += 1.0 / 30.0
	while not h.kit.move.is_empty():
		await M.get_tree().process_frame


## Whoever is left, till nobody is or the time is up; the last few with one more chain, as soon as there are marks enough for them.
func _rest(secs: float) -> void:
	var t := 0.0
	while t < secs and _near() != null:
		var left: int = M._monsters.list.filter(func(m): return is_instance_valid(m) and not m.dead).size()
		if left <= 5 and _most_marks() >= left and _awake_near(4.5).size() == left:
			await _chain_now()
			return
		var m = _near()
		if m.world.distance_to(h.world) > 3.4:
			var to: Vector2 = m.world - h.world
			h.auto_attack = false
			h.auto_dir = Iso.to_screen(to.x, to.y).normalized()
			await M.get_tree().process_frame
			t += 1.0 / 30.0
			continue
		await _stabs(99, 0.2)
		t += 0.2
	h.auto_dir = Vector2.ZERO


func _assassin(H) -> void:
	h.kit._habit = {"t": h.kit._anim_t, "wait": 99.0, "n": ""}
	crowd["state"] = "wait"
	H._begin(crowd, h)
	# (they come thicker than on the floor's own clock, so that all of them are seen in a quarter of a minute)
	for b in crowd["births"]:
		b["t"] = float(b["t"]) * float(M._arg("thick") if M._arg("thick") != "" else "0.55")
	await _wait(1.1)
	zoom = 1.5
	_told("stabs")
	await _stabs(h.kit.most(), 7.0)
	_told("chain, %d marks" % _most_marks())
	zoom = 1.25
	await _chain_now()
	_told("out")
	await _wait(1.0)
	_told("roll")
	h.auto_roll = h.world - _thick() * 2.6
	await _wait(0.5)
	_told("juggling")
	h.aim_hold.start(_thick(), "test", 5.0)
	await _wait(2.5, func(_t: float) -> void:
		if h.big.held():
			h.aim_hold.aim(_thick(), -1.0, 5.0))
	h.aim_hold.let_go()
	_told("let go")
	await _wait(1.4)
	_told("stabs again, %d marks" % _most_marks())
	zoom = 1.5
	await _stabs(h.kit.most(), 4.0)
	_told("chain, %d marks" % _most_marks())
	zoom = 1.25
	await _chain_now()
	_told("out")
	await _wait(1.0)
	_told("the rest")
	zoom = 1.5
	await _rest(5.0)
	_told("quiet")
	zoom = 2.0
	await _wait(1.6)
